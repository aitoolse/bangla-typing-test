import { TypingStats } from '../types/typing';

const BANGLA_COMBINING_OR_JOINER = /^[\u0981-\u0983\u09BC\u09BE-\u09CD\u09D7\u09E2-\u09E3\u200C\u200D]$/;
const BANGLA_CONSONANT = /^[\u0995-\u09B9\u09CE\u09DC-\u09DF\u09F0-\u09F1]$/;
const VIRAMA = '\u09CD';
const ZWJ = '\u200D';

type SegmenterConstructor = new (
  locale?: string,
  options?: { granularity?: 'grapheme' | 'word' | 'sentence' }
) => {
  segment(input: string): Iterable<{ segment: string }>;
};

let cachedSegmenter: InstanceType<SegmenterConstructor> | null | undefined;

function getSegmenter(): InstanceType<SegmenterConstructor> | null {
  if (cachedSegmenter !== undefined) {
    return cachedSegmenter;
  }
  const intlAny = Intl as unknown as { Segmenter?: SegmenterConstructor };
  if (typeof Intl !== 'undefined' && typeof intlAny.Segmenter === 'function') {
    cachedSegmenter = new intlAny.Segmenter('bn', { granularity: 'grapheme' });
  } else {
    cachedSegmenter = null;
  }
  return cachedSegmenter;
}

/**
 * Normalizes Bangla text to Unicode NFC so precomposed characters (ড়, ঢ়, য়, ো, ৌ)
 * match decomposed input from IME keyboards consistently.
 */
export function normalizeBangla(text: string): string {
  return text.normalize('NFC');
}

/**
 * Splits normalized Unicode text into grapheme clusters using Intl.Segmenter('bn')
 * with a Bengali-aware fallback for environments without Intl.Segmenter.
 */
export function segmentGraphemes(text: string): string[] {
  const normalized = normalizeBangla(text);
  if (!normalized) return [];

  const segmenter = getSegmenter();
  if (segmenter) {
    const out: string[] = [];
    for (const part of segmenter.segment(normalized)) {
      out.push(part.segment);
    }
    return out;
  }

  // Fallback grapheme grouping for Bangla conjuncts and vowel signs
  const chars = Array.from(normalized);
  const clusters: string[] = [];
  let i = 0;

  while (i < chars.length) {
    let cluster = chars[i];
    i += 1;

    while (i < chars.length) {
      const next = chars[i];
      const prevChar = cluster[cluster.length - 1];

      if (BANGLA_COMBINING_OR_JOINER.test(next)) {
        cluster += next;
        i += 1;
        continue;
      }

      if ((prevChar === VIRAMA || prevChar === ZWJ) && BANGLA_CONSONANT.test(next)) {
        cluster += next;
        i += 1;
        continue;
      }

      break;
    }

    clusters.push(cluster);
  }

  return clusters;
}

/**
 * Calculates typing speed and accuracy strictly from character counts and elapsed seconds.
 * WPM = (correctChars / 5) / elapsedMinutes
 * CPM = correctChars / elapsedMinutes
 * Accuracy = (correctChars / totalTyped) * 100
 */
export function calculateStats(
  correctChars: number,
  incorrectChars: number,
  totalTyped: number,
  elapsedSeconds: number
): TypingStats {
  const effectiveSeconds = totalTyped > 0 ? Math.max(elapsedSeconds, 1) : 0;
  const elapsedMinutes = effectiveSeconds > 0 ? effectiveSeconds / 60 : 0;

  const wpm = elapsedMinutes > 0 ? Math.round((correctChars / 5) / elapsedMinutes) : 0;
  const cpm = elapsedMinutes > 0 ? Math.round(correctChars / elapsedMinutes) : 0;
  const accuracy =
    totalTyped > 0 ? Math.round(((correctChars / totalTyped) * 100) * 10) / 10 : 0;

  return {
    wpm,
    cpm,
    accuracy,
    errors: incorrectChars,
    correctChars,
    incorrectChars,
    totalTyped,
    elapsedSeconds,
  };
}

export function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDurationReadable(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  if (safe < 60) return `${safe}s`;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return secs === 0 ? `${mins} min` : `${mins}m ${secs}s`;
}

export interface PerformanceRemark {
  level: string;
  summary: string;
}

export function getPerformanceRemark(wpm: number, accuracy: number): PerformanceRemark {
  if (accuracy < 80 && wpm > 0) {
    return {
      level: 'Accuracy Focus Needed',
      summary:
        'Your speed is building, but slowing down slightly to aim for 92%+ accuracy will help you form stronger muscle memory for Bangla conjuncts.',
    };
  }
  if (wpm >= 45 && accuracy >= 94) {
    return {
      level: 'Proficient & Fast',
      summary:
        'Strong fluency and crisp accuracy across Bangla vowel signs and conjuncts. Keep practicing varied formal passages to stay sharp.',
    };
  }
  if (wpm >= 30 && accuracy >= 90) {
    return {
      level: 'Steady Intermediate',
      summary:
        'Good rhythmic typing speed with solid control. Focused practice on tricky Juktakkhor combinations can push you past 40 WPM.',
    };
  }
  if (wpm >= 18) {
    return {
      level: 'Developing Typist',
      summary:
        'You are getting comfortable with the Unicode Bangla layout. Try Practice mode without a countdown to reinforce home-row placement.',
    };
  }
  return {
    level: 'Beginner Stage',
    summary:
      'Great start! Focus on pressing the right keys without looking at the keyboard—speed rises naturally once accuracy becomes consistent.',
  };
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
