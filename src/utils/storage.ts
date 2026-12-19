import { HistoryEntry } from '../types/typing';

const STORAGE_KEY = 'aitoolse_bangla_typing_history_v1';
const MAX_HISTORY_ITEMS = 50;

export function loadHistory(): HistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is HistoryEntry =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.timestamp === 'string' &&
        typeof item.wpm === 'number' &&
        typeof item.cpm === 'number' &&
        typeof item.accuracy === 'number'
    );
  } catch {
    return [];
  }
}

export function saveHistoryEntry(entry: HistoryEntry): HistoryEntry[] {
  const existing = loadHistory();
  const updated = [entry, ...existing].slice(0, MAX_HISTORY_ITEMS);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore quota or storage restriction errors silently
    }
  }
  return updated;
}

export function clearHistoryStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
