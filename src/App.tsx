import React, { useCallback, useRef, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HistorySection } from './components/HistorySection';
import { SeoContentSection } from './components/SeoContentSection';
import { TypingWorkspace } from './components/TypingWorkspace';
import { HistoryEntry } from './types/typing';
import {
  clearHistoryStorage,
  loadHistory,
  saveHistoryEntry,
} from './utils/storage';

export default function App() {
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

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
        />
        <HistorySection history={history} onClearHistory={handleClearHistory} />
        <SeoContentSection />
      </main>
      <Footer />
    </div>
  );
}
