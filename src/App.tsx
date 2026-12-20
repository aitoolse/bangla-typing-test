import React, { useCallback, useMemo, useRef, useState } from 'react';
import { ConnectSection } from './components/ConnectSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HistorySection } from './components/HistorySection';
import { SeoContentSection } from './components/SeoContentSection';
import { TypingWorkspace } from './components/TypingWorkspace';
import { HistoryEntry, TestDuration, TestMode } from './types/typing';
import {
  clearHistoryStorage,
  loadHistory,
  saveHistoryEntry,
} from './utils/storage';

const DURATION_MAP: Record<string, { seconds: TestDuration; label: string }> = {
  '1': { seconds: 60, label: '1 minute' },
  '2': { seconds: 120, label: '2 minutes' },
  '5': { seconds: 300, label: '5 minutes' },
};

function readDeepLinkPreset(): {
  initialMode: TestMode;
  initialDuration: TestDuration;
  presetNote: string | null;
} {
  if (typeof window === 'undefined') {
    return { initialMode: 'test', initialDuration: 60, presetNote: null };
  }

  const params = new URLSearchParams(window.location.search);
  const rawDuration = params.get('duration')?.trim().toLowerCase() ?? '';
  const rawMode = params.get('mode')?.trim().toLowerCase() ?? '';

  const normalizedDurationKey = rawDuration.endsWith('m')
    ? rawDuration.slice(0, -1)
    : rawDuration;
  const matchedDuration = DURATION_MAP[normalizedDurationKey];
  const matchedMode: TestMode | null =
    rawMode === 'test' || rawMode === 'practice' ? rawMode : null;

  const initialMode: TestMode = matchedMode ?? 'test';
  const initialDuration: TestDuration = matchedDuration?.seconds ?? 60;

  if (!matchedDuration && !matchedMode) {
    return { initialMode, initialDuration, presetNote: null };
  }

  const parts: string[] = [];
  if (matchedDuration) {
    parts.push(matchedDuration.label);
  }
  if (matchedMode) {
    parts.push(matchedMode === 'test' ? 'Test mode' : 'Practice mode');
  }

  return {
    initialMode,
    initialDuration,
    presetNote: `Deep-link preset: ${parts.join(' · ')}`,
  };
}

export default function App() {
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const preset = useMemo(() => readDeepLinkPreset(), []);

  const handleTestComplete = useCallback((entry: HistoryEntry) => {
    const updated = saveHistoryEntry(entry);
    setHistory(updated);
  }, []);

  const handleClearHistory = useCallback(() => {
    clearHistoryStorage();
    setHistory([]);
  }, []);

  const handleStartTyping = useCallback(() => {
    const workspace = document.getElementById('typing-workspace');
    if (workspace) {
      workspace.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      textareaRef.current?.focus({ preventScroll: true });
    }, 200);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header onStartTyping={handleStartTyping} />
      <main className="flex-1">
        <TypingWorkspace
          onTestComplete={handleTestComplete}
          textareaRef={textareaRef}
          initialMode={preset.initialMode}
          initialDuration={preset.initialDuration}
          presetNote={preset.presetNote}
        />
        <HistorySection history={history} onClearHistory={handleClearHistory} />
        <SeoContentSection />
        <ConnectSection presetNote={preset.presetNote} />
      </main>
      <Footer />
    </div>
  );
}
