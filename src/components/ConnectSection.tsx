import React, { useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';

interface TryResult {
  label: string;
  endpoint: string;
  status: number | null;
  statusText: string;
  body: string;
  isError: boolean;
}

const SPEC_REST_PAYLOAD = {
  duration: 2,
  mode: 'test',
};

const RESULT_REST_PAYLOAD = {
  targetText: 'কখগঘঙচছজঝঞ',
  typedText: 'কখগঘঙচছজঝট',
  elapsedSeconds: 60,
};

const SPEC_MCP_PAYLOAD = {
  jsonrpc: '2.0',
  id: 1,
  method: 'tools/call',
  params: {
    name: 'get_typing_test_spec',
    arguments: SPEC_REST_PAYLOAD,
  },
};

const RESULT_MCP_PAYLOAD = {
  jsonrpc: '2.0',
  id: 2,
  method: 'tools/call',
  params: {
    name: 'calculate_typing_result',
    arguments: RESULT_REST_PAYLOAD,
  },
};

const DISCOVERY_LINKS = [
  { label: 'OpenAPI 3.1 (/openapi.json)', href: '/openapi.json' },
  { label: 'MCP Manifest (/mcp.json)', href: '/mcp.json' },
  { label: 'LLMs Guide (/llms.txt)', href: '/llms.txt' },
] as const;

interface ConnectSectionProps {
  presetNote: string | null;
}

export const ConnectSection: React.FC<ConnectSectionProps> = ({ presetNote }) => {
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [response, setResponse] = useState<TryResult | null>(null);

  const runLiveRequest = async (
    actionKey: string,
    label: string,
    endpoint: string,
    payload: Record<string, unknown>
  ) => {
    setLoadingAction(actionKey);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const rawText = await res.text();
      let formattedBody = rawText;
      try {
        formattedBody = JSON.stringify(JSON.parse(rawText), null, 2);
      } catch {
        // Keep raw text if response was not valid JSON
      }

      setResponse({
        label,
        endpoint,
        status: res.status,
        statusText: res.statusText || (res.ok ? 'OK' : 'Error'),
        body: formattedBody,
        isError: !res.ok,
      });
    } catch (err) {
      setResponse({
        label,
        endpoint,
        status: null,
        statusText: 'Network Error',
        body:
          err instanceof Error
            ? `Request failed: ${err.message}`
            : 'Request failed due to a network error.',
        isError: true,
      });
    } finally {
      setLoadingAction(null);
    }
  };

  const isBusy = loadingAction !== null;

  return (
    <section
      id="connect-api-mcp"
      aria-labelledby="connect-heading"
      className="border-t border-slate-200 bg-slate-50"
    >
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7">
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h2
                id="connect-heading"
                className="text-2xl font-bold tracking-tight text-slate-900"
              >
                Connect / API &amp; MCP
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
                Stateless, public JSON endpoints for AI agents, scripts, and
                integrations. No API key, login, or server storage—both REST and MCP
                share the exact same Unicode grapheme scoring core.
              </p>
              {presetNote && (
                <p className="mt-2 text-xs font-medium text-teal-800">{presetNote}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium">
              {DISCOVERY_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="inline-flex whitespace-nowrap items-center gap-1 text-teal-700 transition-colors hover:text-teal-900 hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                >
                  {link.label}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* Endpoints & Scoring Formulas */}
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-4 sm:p-5">
              <h3 className="text-sm font-semibold text-slate-900">
                Public Endpoints (POST · JSON only · CORS enabled)
              </h3>
              <ul className="mt-3 space-y-2 text-xs sm:text-sm">
                <li className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between">
                  <code className="font-mono-tabular font-semibold text-teal-800">
                    POST /api/mcp
                  </code>
                  <span className="text-slate-600">JSON-RPC 2.0 (stateless)</span>
                </li>
                <li className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between">
                  <code className="font-mono-tabular font-semibold text-teal-800">
                    POST /api/v1/typing-spec
                  </code>
                  <span className="text-slate-600">Config, categories &amp; deep link</span>
                </li>
                <li className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between">
                  <code className="font-mono-tabular font-semibold text-teal-800">
                    POST /api/v1/typing-result
                  </code>
                  <span className="text-slate-600">Grapheme-aware score</span>
                </li>
              </ul>
              <p className="mt-3 text-xs text-slate-500">
                Base URL:{' '}
                <code className="font-mono-tabular text-slate-700">
                  https://banglatypingtest.aitoolse.com
                </code>{' '}
                · Max body 65,536 bytes · 60 req/min per IP
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 sm:p-5">
              <h3 className="text-sm font-semibold text-slate-900">
                Exact Scoring Formulas (2 decimal places in API/MCP)
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-slate-700 sm:text-sm">
                <li>
                  <code className="font-mono-tabular text-teal-800">
                    wpm = (correctCharacters / 5) / elapsedMinutes
                  </code>
                </li>
                <li>
                  <code className="font-mono-tabular text-teal-800">
                    cpm = correctCharacters / elapsedMinutes
                  </code>
                </li>
                <li>
                  <code className="font-mono-tabular text-teal-800">
                    accuracy = correctCharacters / totalTyped * 100
                  </code>
                </li>
              </ul>
              <p className="mt-3 text-xs text-slate-500">
                NFC-normalized Unicode segmented via{' '}
                <code className="font-mono-tabular text-slate-700">
                  Intl.Segmenter(&apos;bn&apos;, &#123; granularity: &apos;grapheme&apos; &#125;)
                </code>
                . Extra typed graphemes beyond target count as errors.
              </p>
            </div>
          </div>

          {/* Example JSON Payloads */}
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold text-slate-700 sm:text-sm">
                Example MCP Call — get_typing_test_spec
              </h3>
              <pre className="font-mono-tabular mt-2 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-800">
                {JSON.stringify(SPEC_MCP_PAYLOAD, null, 2)}
              </pre>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-700 sm:text-sm">
                Example REST Call — /api/v1/typing-result
              </h3>
              <pre className="font-mono-tabular mt-2 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-800">
                {JSON.stringify(RESULT_REST_PAYLOAD, null, 2)}
              </pre>
            </div>
          </div>

          {/* Live Try-it Controls */}
          <div className="mt-6 border-t border-slate-100 pt-6">
            <h3 className="text-sm font-semibold text-slate-900">
              Live Same-Origin Requests
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Click any button below to send a real POST request from your browser and
              inspect the live HTTP status and JSON response.
            </p>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={isBusy}
                onClick={() =>
                  runLiveRequest(
                    'mcp-spec',
                    'Try MCP typing-spec',
                    '/api/mcp',
                    SPEC_MCP_PAYLOAD
                  )
                }
                className="inline-flex whitespace-nowrap shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                {loadingAction === 'mcp-spec' ? 'Sending...' : 'Try MCP typing-spec'}
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={() =>
                  runLiveRequest(
                    'rest-spec',
                    'Try REST typing-spec',
                    '/api/v1/typing-spec',
                    SPEC_REST_PAYLOAD
                  )
                }
                className="inline-flex whitespace-nowrap shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                <Play className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                {loadingAction === 'rest-spec' ? 'Sending...' : 'Try REST typing-spec'}
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={() =>
                  runLiveRequest(
                    'mcp-result',
                    'Try MCP typing-result',
                    '/api/mcp',
                    RESULT_MCP_PAYLOAD
                  )
                }
                className="inline-flex whitespace-nowrap shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                {loadingAction === 'mcp-result'
                  ? 'Sending...'
                  : 'Try MCP typing-result'}
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={() =>
                  runLiveRequest(
                    'rest-result',
                    'Try REST typing-result',
                    '/api/v1/typing-result',
                    RESULT_REST_PAYLOAD
                  )
                }
                className="inline-flex whitespace-nowrap shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                <Play className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                {loadingAction === 'rest-result'
                  ? 'Sending...'
                  : 'Try REST typing-result'}
              </button>
            </div>

            <div className="mt-4">
              {response && (
                <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
                  <span className="font-semibold text-slate-900">{response.label}</span>
                  <span aria-hidden="true">·</span>
                  <code className="font-mono-tabular text-slate-700">
                    POST {response.endpoint}
                  </code>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-mono-tabular font-semibold ${
                      response.isError ? 'text-rose-700' : 'text-emerald-700'
                    }`}
                  >
                    HTTP {response.status !== null ? response.status : '—'}{' '}
                    {response.statusText}
                  </span>
                </div>
              )}

              <pre
                aria-live="polite"
                className={`font-mono-tabular max-h-96 overflow-auto rounded-xl border p-4 text-xs leading-relaxed ${
                  response?.isError
                    ? 'border-rose-200 bg-rose-50/50 text-rose-900'
                    : 'border-slate-200 bg-slate-900 text-slate-100'
                }`}
              >
                {loadingAction
                  ? 'Sending live request...'
                  : response
                    ? response.body
                    : 'Click a button above to call /api/mcp or /api/v1/* and view the live response.'}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
