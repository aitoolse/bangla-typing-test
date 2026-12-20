/**
 * Shared pure-JavaScript ESM core for Bangla Typing Test REST & MCP endpoints.
 * No external dependencies, no auth, no env vars, stateless.
 */

export const BASE_URL = 'https://banglatypingtest.aitoolse.com';
export const MCP_ENDPOINT = `${BASE_URL}/api/mcp`;
export const DEFAULT_PROTOCOL_VERSION = '2025-06-18';
export const SERVER_INFO = {
  name: 'bangla-typing-test-mcp',
  title: 'Bangla Typing Test MCP Server',
  version: '1.0.0',
};

export const MAX_BODY_BYTES = 65536;
export const MAX_TEXT_LENGTH = 20000;
export const MAX_ELAPSED_SECONDS = 86400;
export const RATE_LIMIT_MAX = 60;
export const RATE_LIMIT_WINDOW_MS = 60_000;

export const SUPPORTED_DURATIONS_MINUTES = [1, 2, 5];
export const SUPPORTED_MODES = ['test', 'practice'];
export const CATEGORY_IDS = ['general', 'govt-job', 'bcs', 'literature'];

export const FORMULAS = {
  wpm: '(correctCharacters / 5) / elapsedMinutes',
  cpm: 'correctCharacters / elapsedMinutes',
  accuracy: 'correctCharacters / totalTyped * 100',
};

export const SANITY_EXAMPLE = {
  targetText: 'কখগঘঙচছজঝঞ',
  typedText: 'কখগঘঙচছজঝট',
  elapsedSeconds: 60,
};

// In-memory per-IP fixed-window rate limiter (best-effort on serverless)
const rateBuckets = new Map();

function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function getClientIp(req) {
  const forwarded = req.headers?.['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim().length > 0) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = req.headers?.['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim().length > 0) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(req) {
  const now = Date.now();
  // Periodic light cleanup so map stays bounded
  if (rateBuckets.size > 5000) {
    for (const [key, bucket] of rateBuckets.entries()) {
      if (bucket.resetAt <= now) {
        rateBuckets.delete(key);
      }
    }
  }

  const ip = getClientIp(req);
  let bucket = rateBuckets.get(ip);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
    rateBuckets.set(ip, bucket);
  }

  bucket.count += 1;
  if (bucket.count > RATE_LIMIT_MAX) {
    const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    return { allowed: false, retryAfter };
  }
  return { allowed: true, retryAfter: 0 };
}

export function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Expose-Headers', 'Retry-After');
}

export function sendJson(res, statusCode, payload, extraHeaders = {}) {
  setCorsHeaders(res);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  for (const [key, value] of Object.entries(extraHeaders)) {
    res.setHeader(key, value);
  }
  res.statusCode = statusCode;
  res.end(JSON.stringify(payload));
}

export function sendEmpty(res, statusCode, extraHeaders = {}) {
  setCorsHeaders(res);
  for (const [key, value] of Object.entries(extraHeaders)) {
    res.setHeader(key, value);
  }
  res.statusCode = statusCode;
  res.end();
}

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    // Handle environments where Vercel or middleware already parsed the body
    if (req.body !== undefined) {
      if (Buffer.isBuffer(req.body)) {
        if (req.body.byteLength > MAX_BODY_BYTES) {
          const err = new Error(`Request body exceeds ${MAX_BODY_BYTES} bytes.`);
          err.code = 'PAYLOAD_TOO_LARGE';
          reject(err);
          return;
        }
        resolve(req.body.toString('utf8'));
        return;
      }
      if (typeof req.body === 'string') {
        const bytes = Buffer.byteLength(req.body, 'utf8');
        if (bytes > MAX_BODY_BYTES) {
          const err = new Error(`Request body exceeds ${MAX_BODY_BYTES} bytes.`);
          err.code = 'PAYLOAD_TOO_LARGE';
          reject(err);
          return;
        }
        resolve(req.body);
        return;
      }
      if (typeof req.body === 'object' && req.body !== null) {
        const serialized = JSON.stringify(req.body);
        if (Buffer.byteLength(serialized, 'utf8') > MAX_BODY_BYTES) {
          const err = new Error(`Request body exceeds ${MAX_BODY_BYTES} bytes.`);
          err.code = 'PAYLOAD_TOO_LARGE';
          reject(err);
          return;
        }
        resolve(serialized);
        return;
      }
    }

    const declaredLength = Number(req.headers?.['content-length']);
    if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
      const err = new Error(`Request body exceeds ${MAX_BODY_BYTES} bytes.`);
      err.code = 'PAYLOAD_TOO_LARGE';
      reject(err);
      return;
    }

    const chunks = [];
    let totalBytes = 0;
    let aborted = false;

    req.on('data', (chunk) => {
      if (aborted) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.byteLength;
      if (totalBytes > MAX_BODY_BYTES) {
        aborted = true;
        const err = new Error(`Request body exceeds ${MAX_BODY_BYTES} bytes.`);
        err.code = 'PAYLOAD_TOO_LARGE';
        reject(err);
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      if (aborted) return;
      resolve(Buffer.concat(chunks).toString('utf8'));
    });

    req.on('error', (err) => {
      if (aborted) return;
      reject(err);
    });
  });
}

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Shared grapheme segmentation matching src/utils/bangla.ts:
 * NFC normalization + Intl.Segmenter('bn', { granularity: 'grapheme' })
 * with Array.from fallback if Intl.Segmenter is unavailable.
 */
let cachedSegmenter;

function getSegmenter() {
  if (cachedSegmenter !== undefined) {
    return cachedSegmenter;
  }
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    cachedSegmenter = new Intl.Segmenter('bn', { granularity: 'grapheme' });
  } else {
    cachedSegmenter = null;
  }
  return cachedSegmenter;
}

export function normalizeBangla(text) {
  return text.normalize('NFC');
}

export function segmentGraphemes(text) {
  const normalized = normalizeBangla(text);
  if (!normalized) return [];

  const segmenter = getSegmenter();
  if (segmenter) {
    const out = [];
    for (const part of segmenter.segment(normalized)) {
      out.push(part.segment);
    }
    return out;
  }

  return Array.from(normalized);
}

export class InputError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'InputError';
    this.code = code;
  }
}

function parseDurationMinutes(raw) {
  if (raw === undefined) {
    return 1;
  }
  if (typeof raw === 'number') {
    if (SUPPORTED_DURATIONS_MINUTES.includes(raw)) {
      return raw;
    }
    throw new InputError(
      'INVALID_DURATION',
      'duration must be 1, 2, or 5 minutes (also accepts "1", "2", "5", "1m", "2m", "5m").'
    );
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim().toLowerCase();
    const match = trimmed.match(/^([125])m?$/);
    if (match) {
      return Number(match[1]);
    }
    throw new InputError(
      'INVALID_DURATION',
      'duration must be 1, 2, or 5 minutes (also accepts "1", "2", "5", "1m", "2m", "5m").'
    );
  }
  throw new InputError(
    'INVALID_DURATION',
    'duration must be 1, 2, or 5 minutes (also accepts "1", "2", "5", "1m", "2m", "5m").'
  );
}

function parseMode(raw) {
  if (raw === undefined) {
    return 'test';
  }
  if (typeof raw === 'string') {
    const normalized = raw.trim().toLowerCase();
    if (SUPPORTED_MODES.includes(normalized)) {
      return normalized;
    }
  }
  throw new InputError('INVALID_MODE', 'mode must be "test" or "practice".');
}

/**
 * Tool 1: get_typing_test_spec
 */
export function getTypingTestSpec(input = {}) {
  if (!isPlainObject(input)) {
    throw new InputError('INVALID_ARGUMENTS', 'Arguments must be a JSON object.');
  }

  const durationMinutes = parseDurationMinutes(input.duration);
  const mode = parseMode(input.mode);
  const durationSeconds = durationMinutes * 60;
  const timed = mode === 'test';
  const deepLinkUrl = `${BASE_URL}/?duration=${durationMinutes}&mode=${mode}`;

  return {
    tool: 'get_typing_test_spec',
    mode,
    durationMinutes,
    durationSeconds,
    timed,
    supportedDurationsMinutes: [...SUPPORTED_DURATIONS_MINUTES],
    supportedModes: [...SUPPORTED_MODES],
    categories: [...CATEGORY_IDS],
    formulas: { ...FORMULAS },
    processingNote:
      "The typing test runs in the user's browser; history is localStorage only. Practice mode is untimed, so duration applies to test mode.",
    deepLinkUrl,
    nextStep:
      'Open deepLinkUrl and start typing; timer starts on first character in test mode.',
  };
}

function pickAlias(obj, names) {
  for (const name of names) {
    if (Object.prototype.hasOwnProperty.call(obj, name) && obj[name] !== undefined) {
      return obj[name];
    }
  }
  return undefined;
}

/**
 * Tool 2: calculate_typing_result
 * Exact scoring logic replicated from src/components/TypingWorkspace.tsx + src/utils/bangla.ts
 * with 2-decimal-place rounding for API/MCP output.
 */
export function calculateTypingResult(input = {}) {
  if (!isPlainObject(input)) {
    throw new InputError('INVALID_ARGUMENTS', 'Arguments must be a JSON object.');
  }

  const targetText = pickAlias(input, ['targetText', 'target', 'passage']);
  const typedText = pickAlias(input, ['typedText', 'typed', 'input']);
  const elapsedSeconds = pickAlias(input, [
    'elapsedSeconds',
    'seconds',
    'durationSeconds',
  ]);

  if (typeof targetText !== 'string' || targetText.length === 0) {
    throw new InputError(
      'INVALID_TARGET_TEXT',
      'targetText (aliases: target, passage) is required and must be a non-empty string.'
    );
  }
  if (targetText.length > MAX_TEXT_LENGTH) {
    throw new InputError(
      'TARGET_TEXT_TOO_LONG',
      `targetText must be ${MAX_TEXT_LENGTH} characters or fewer.`
    );
  }

  if (typeof typedText !== 'string') {
    throw new InputError(
      'INVALID_TYPED_TEXT',
      'typedText (aliases: typed, input) is required and must be a string (empty string allowed).'
    );
  }
  if (typedText.length > MAX_TEXT_LENGTH) {
    throw new InputError(
      'TYPED_TEXT_TOO_LONG',
      `typedText must be ${MAX_TEXT_LENGTH} characters or fewer.`
    );
  }

  if (
    typeof elapsedSeconds !== 'number' ||
    !Number.isFinite(elapsedSeconds) ||
    elapsedSeconds <= 0 ||
    elapsedSeconds > MAX_ELAPSED_SECONDS
  ) {
    throw new InputError(
      'INVALID_ELAPSED_SECONDS',
      `elapsedSeconds (aliases: seconds, durationSeconds) must be a number > 0 and <= ${MAX_ELAPSED_SECONDS}.`
    );
  }

  const targetGraphemes = segmentGraphemes(targetText);
  const typedGraphemes = segmentGraphemes(typedText);

  const limit = Math.min(typedGraphemes.length, targetGraphemes.length);
  let correctCharacters = 0;
  for (let i = 0; i < limit; i += 1) {
    if (typedGraphemes[i] === targetGraphemes[i]) {
      correctCharacters += 1;
    }
  }

  const totalTyped = typedGraphemes.length;
  const errors = totalTyped - correctCharacters;
  const targetCharacters = targetGraphemes.length;

  const elapsedMinutesRaw = elapsedSeconds / 60;
  const cpmRaw = correctCharacters / elapsedMinutesRaw;
  const wpmRaw = correctCharacters / 5 / elapsedMinutesRaw;
  const accuracyRaw = totalTyped > 0 ? (correctCharacters / totalTyped) * 100 : 0;

  return {
    tool: 'calculate_typing_result',
    correctCharacters,
    errors,
    totalTyped,
    targetCharacters,
    elapsedSeconds,
    elapsedMinutes: round2(elapsedMinutesRaw),
    wpm: round2(wpmRaw),
    cpm: round2(cpmRaw),
    accuracy: round2(accuracyRaw),
    formulas: { ...FORMULAS },
    deepLinkUrl: `${BASE_URL}/`,
    note: 'This calculation is stateless and stores no typing text or results.',
  };
}

export const MCP_TOOLS = [
  {
    name: 'get_typing_test_spec',
    title: 'Get Bangla Typing Test Specification',
    description:
      'Returns the supported Bangla typing test configuration, categories, scoring formulas, and a deep link to launch the interactive browser typing test.',
    annotations: {
      readOnlyHint: true,
    },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        duration: {
          oneOf: [{ type: 'integer', enum: [1, 2, 5] }, { type: 'string' }],
          default: 1,
          description:
            'Test duration in minutes (1, 2, or 5). Also accepts strings like "2" or "2m".',
        },
        mode: {
          type: 'string',
          enum: ['test', 'practice'],
          default: 'test',
          description: 'Typing session mode: "test" (timed) or "practice" (untimed).',
        },
      },
    },
    outputSchema: {
      type: 'object',
      required: [
        'tool',
        'mode',
        'durationMinutes',
        'durationSeconds',
        'timed',
        'supportedDurationsMinutes',
        'supportedModes',
        'categories',
        'formulas',
        'processingNote',
        'deepLinkUrl',
        'nextStep',
      ],
      properties: {
        tool: { type: 'string' },
        mode: { type: 'string', enum: ['test', 'practice'] },
        durationMinutes: { type: 'integer', enum: [1, 2, 5] },
        durationSeconds: { type: 'integer' },
        timed: { type: 'boolean' },
        supportedDurationsMinutes: { type: 'array', items: { type: 'integer' } },
        supportedModes: { type: 'array', items: { type: 'string' } },
        categories: { type: 'array', items: { type: 'string' } },
        formulas: {
          type: 'object',
          properties: {
            wpm: { type: 'string' },
            cpm: { type: 'string' },
            accuracy: { type: 'string' },
          },
        },
        processingNote: { type: 'string' },
        deepLinkUrl: { type: 'string' },
        nextStep: { type: 'string' },
      },
    },
  },
  {
    name: 'calculate_typing_result',
    title: 'Calculate Bangla Typing Test Result',
    description:
      'Statelessly computes Unicode Bangla typing WPM, CPM, accuracy, and grapheme-level error counts using NFC normalization and Intl.Segmenter("bn", { granularity: "grapheme" }).',
    annotations: {
      readOnlyHint: true,
    },
    inputSchema: {
      type: 'object',
      required: ['targetText', 'typedText', 'elapsedSeconds'],
      properties: {
        targetText: {
          type: 'string',
          minLength: 1,
          maxLength: MAX_TEXT_LENGTH,
          description: 'Reference Unicode Bangla passage text (aliases: target, passage).',
        },
        typedText: {
          type: 'string',
          maxLength: MAX_TEXT_LENGTH,
          description:
            'User-typed Unicode Bangla text; may be empty string (aliases: typed, input).',
        },
        elapsedSeconds: {
          type: 'number',
          exclusiveMinimum: 0,
          maximum: MAX_ELAPSED_SECONDS,
          description:
            'Elapsed typing time in seconds (> 0 and <= 86400; aliases: seconds, durationSeconds).',
        },
      },
    },
    outputSchema: {
      type: 'object',
      required: [
        'tool',
        'correctCharacters',
        'errors',
        'totalTyped',
        'targetCharacters',
        'elapsedSeconds',
        'elapsedMinutes',
        'wpm',
        'cpm',
        'accuracy',
        'formulas',
        'deepLinkUrl',
        'note',
      ],
      properties: {
        tool: { type: 'string' },
        correctCharacters: { type: 'integer' },
        errors: { type: 'integer' },
        totalTyped: { type: 'integer' },
        targetCharacters: { type: 'integer' },
        elapsedSeconds: { type: 'number' },
        elapsedMinutes: { type: 'number' },
        wpm: { type: 'number' },
        cpm: { type: 'number' },
        accuracy: { type: 'number' },
        formulas: {
          type: 'object',
          properties: {
            wpm: { type: 'string' },
            cpm: { type: 'string' },
            accuracy: { type: 'string' },
          },
        },
        deepLinkUrl: { type: 'string' },
        note: { type: 'string' },
      },
    },
  },
];

function toolSuccess(structuredContent) {
  return {
    content: [{ type: 'text', text: JSON.stringify(structuredContent) }],
    structuredContent,
    isError: false,
  };
}

function toolFailure(code, message) {
  const payload = { error: { code, message } };
  return {
    content: [{ type: 'text', text: JSON.stringify(payload) }],
    structuredContent: payload,
    isError: true,
  };
}

export function executeMcpTool(name, args) {
  if (name === 'get_typing_test_spec') {
    try {
      return toolSuccess(getTypingTestSpec(args ?? {}));
    } catch (err) {
      if (err instanceof InputError) {
        return toolFailure(err.code, err.message);
      }
      return toolFailure('INTERNAL_ERROR', 'Failed to compute typing test spec.');
    }
  }

  if (name === 'calculate_typing_result') {
    try {
      return toolSuccess(calculateTypingResult(args ?? {}));
    } catch (err) {
      if (err instanceof InputError) {
        return toolFailure(err.code, err.message);
      }
      return toolFailure('INTERNAL_ERROR', 'Failed to calculate typing result.');
    }
  }

  return toolFailure('UNKNOWN_TOOL', `Unknown tool: ${String(name)}`);
}

/**
 * Common preflight, method guard, rate limit, content-type, body cap, and JSON parser.
 */
async function preparePostJson(req, res) {
  const method = (req.method || 'GET').toUpperCase();

  if (method === 'OPTIONS') {
    sendEmpty(res, 204);
    return { handled: true };
  }

  const rate = checkRateLimit(req);
  if (!rate.allowed) {
    sendJson(
      res,
      429,
      {
        error: {
          code: 'RATE_LIMITED',
          message: `Rate limit exceeded (${RATE_LIMIT_MAX} requests/minute).`,
        },
      },
      { 'Retry-After': String(rate.retryAfter) }
    );
    return { handled: true };
  }

  if (method !== 'POST') {
    sendJson(
      res,
      405,
      {
        error: {
          code: 'METHOD_NOT_ALLOWED',
          message: 'Method not allowed. Use POST.',
        },
      },
      { Allow: 'POST' }
    );
    return { handled: true };
  }

  const contentType = req.headers?.['content-type'];
  if (
    typeof contentType === 'string' &&
    contentType.trim().length > 0 &&
    !contentType.toLowerCase().includes('application/json')
  ) {
    sendJson(res, 415, {
      error: {
        code: 'UNSUPPORTED_MEDIA_TYPE',
        message: 'Content-Type must be application/json.',
      },
    });
    return { handled: true };
  }

  let rawBody = '';
  try {
    rawBody = await readRawBody(req);
  } catch (err) {
    if (err?.code === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 413, {
        error: {
          code: 'PAYLOAD_TOO_LARGE',
          message: `Request body exceeds ${MAX_BODY_BYTES} bytes.`,
        },
      });
      return { handled: true };
    }
    sendJson(res, 400, {
      error: { code: 'READ_ERROR', message: 'Failed to read request body.' },
    });
    return { handled: true };
  }

  let parsed;
  try {
    parsed = rawBody.trim().length > 0 ? JSON.parse(rawBody) : null;
  } catch {
    return { handled: false, parseError: true };
  }

  return { handled: false, parseError: false, body: parsed };
}

export async function handleRestEndpoint(req, res, computeFn) {
  const prep = await preparePostJson(req, res);
  if (prep.handled) return;

  if (prep.parseError || prep.body === null) {
    sendJson(res, 400, {
      error: { code: 'INVALID_JSON', message: 'Request body must be valid JSON.' },
    });
    return;
  }

  try {
    const result = computeFn(prep.body);
    sendJson(res, 200, result);
  } catch (err) {
    if (err instanceof InputError) {
      sendJson(res, 400, { error: { code: err.code, message: err.message } });
      return;
    }
    sendJson(res, 500, {
      error: { code: 'INTERNAL_ERROR', message: 'Unexpected server error.' },
    });
  }
}

function rpcError(res, statusCode, id, code, message) {
  sendJson(res, statusCode, {
    jsonrpc: '2.0',
    id: id !== undefined ? id : null,
    error: { code, message },
  });
}

function rpcResult(res, id, result) {
  sendJson(res, 200, {
    jsonrpc: '2.0',
    id,
    result,
  });
}

export async function handleMcpRequest(req, res) {
  const prep = await preparePostJson(req, res);
  if (prep.handled) return;

  if (prep.parseError) {
    rpcError(res, 400, null, -32700, 'Parse error: invalid JSON.');
    return;
  }

  const msg = prep.body;
  if (
    !isPlainObject(msg) ||
    msg.jsonrpc !== '2.0' ||
    typeof msg.method !== 'string' ||
    msg.method.length === 0
  ) {
    rpcError(res, 400, isPlainObject(msg) ? msg.id : null, -32600, 'Invalid Request.');
    return;
  }

  const hasId = Object.prototype.hasOwnProperty.call(msg, 'id');
  const id = msg.id;

  // JSON-RPC notification (no id) -> 202 empty
  if (!hasId) {
    sendEmpty(res, 202);
    return;
  }

  if (id !== null && typeof id !== 'string' && typeof id !== 'number') {
    rpcError(res, 400, null, -32600, 'Invalid Request: id must be string, number, or null.');
    return;
  }

  const params = isPlainObject(msg.params) ? msg.params : {};

  switch (msg.method) {
    case 'server/discover': {
      rpcResult(res, id, {
        protocolVersion: DEFAULT_PROTOCOL_VERSION,
        serverInfo: SERVER_INFO,
        capabilities: { tools: {} },
        transport: 'streamable-http',
        stateless: true,
        endpoint: MCP_ENDPOINT,
        tools: MCP_TOOLS.map((t) => ({
          name: t.name,
          title: t.title,
          description: t.description,
        })),
      });
      return;
    }

    case 'initialize': {
      const requestedVersion =
        typeof params.protocolVersion === 'string' &&
        params.protocolVersion.trim().length > 0
          ? params.protocolVersion.trim()
          : DEFAULT_PROTOCOL_VERSION;
      rpcResult(res, id, {
        protocolVersion: requestedVersion,
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
      });
      return;
    }

    case 'ping': {
      rpcResult(res, id, {});
      return;
    }

    case 'tools/list': {
      rpcResult(res, id, { tools: MCP_TOOLS });
      return;
    }

    case 'tools/call': {
      const toolName = params.name;
      if (typeof toolName !== 'string' || toolName.length === 0) {
        rpcResult(res, id, toolFailure('INVALID_ARGUMENTS', 'params.name is required.'));
        return;
      }
      const toolArgs = params.arguments === undefined ? {} : params.arguments;
      rpcResult(res, id, executeMcpTool(toolName, toolArgs));
      return;
    }

    default: {
      rpcError(res, 200, id, -32601, `Method not found: ${msg.method}`);
    }
  }
}
