import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Flag,
  Keyboard,
  RefreshCw,
  RotateCcw,
  Shuffle,
  Timer,
} from 'lucide-react';
import { PASSAGES } from '../data/passages';
import { PRACTICE_TIPS } from '../data/seoContent';
import {
  HistoryEntry,
  PassageCategory,
  TestDuration,
  TestMode,
  TestStatus,
} from '../types/typing';
import {
  calculateStats,
  copyTextToClipboard,
  formatDurationReadable,
  formatTime,
  getPerformanceRemark,
  segmentGraphemes,
} from '../utils/bangla';

interface TypingWorkspaceProps {
  onTestComplete: (entry: HistoryEntry) => void;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  initialMode?: TestMode;
  initialDuration?: TestDuration;
  presetNote?: string | null;
}

const CATEGORIES: PassageCategory[] = ['General', 'Govt Job', 'BCS', 'Literature'];

const DURATIONS: { value: TestDuration; label: string }[] = [
  { value: 60, label: '1 minute' },
  { value: 120, label: '2 minutes' },
  { value: 300, label: '5 minutes' },
];

export const TypingWorkspace: React.FC<TypingWorkspaceProps> = ({
  onTestComplete,
  textareaRef,
  initialMode = 'test',
  initialDuration = 60,
  presetNote = null,
}) => {
  const [mode, setMode] = useState<TestMode>(initialMode);
  const [duration, setDuration] = useState<TestDuration>(initialDuration);
  const [category, setCategory] = useState<PassageCategory>('General');
  const [passageIndex, setPassageIndex] = useState<number>(0);

  const [status, setStatus] = useState<TestStatus>('idle');
  const [typedText, setTypedText] = useState<string>('');
  const [isComposing, setIsComposing] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  // Accumulates counts when a user completes a passage before time runs out
  const [completedSegments, setCompletedSegments] = useState<{
    correct: number;
    incorrect: number;
    total: number;
    passagesDone: number;
  }>({ correct: 0, incorrect: 0, total: 0, passagesDone: 0 });

  const [pasteNotice, setPasteNotice] = useState<string | null>(null);
  const [advanceNotice, setAdvanceNotice] = useState<string | null>(null);
  const [finalResult, setFinalResult] = useState<HistoryEntry | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const startTimeRef = useRef<number | null>(null);
  const passageBoxRef = useRef<HTMLDivElement | null>(null);
  const currentCharRef = useRef<HTMLSpanElement | null>(null);

  const categoryPassages = useMemo(
    () => PASSAGES.filter((p) => p.category === category),
    [category]
  );

  const currentPassage = categoryPassages[passageIndex % categoryPassages.length];

  const targetGraphemes = useMemo(
    () => segmentGraphemes(currentPassage.text),
    [currentPassage.text]
  );

  const typedGraphemes = useMemo(() => segmentGraphemes(typedText), [typedText]);

  // Evaluate current passage grapheme-by-grapheme
  const currentEvaluation = useMemo(() => {
    let correct = 0;
    let incorrect = 0;
    const states: Array<'correct' | 'incorrect' | 'pending'> = new Array(
      targetGraphemes.length
    ).fill('pending');

    for (let i = 0; i < typedGraphemes.length; i += 1) {
      if (i < targetGraphemes.length) {
        if (typedGraphemes[i] === targetGraphemes[i]) {
          states[i] = 'correct';
          correct += 1;
        } else {
          states[i] = 'incorrect';
          incorrect += 1;
        }
      } else {
        incorrect += 1;
      }
    }

    return {
      correct,
      incorrect,
      total: typedGraphemes.length,
      states,
    };
  }, [targetGraphemes, typedGraphemes]);

  const totalCorrect = completedSegments.correct + currentEvaluation.correct;
  const totalIncorrect = completedSegments.incorrect + currentEvaluation.incorrect;
  const totalTyped = completedSegments.total + currentEvaluation.total;

  // Keep latest values in a ref so timer expiry never reads stale state
  const latestSnapshotRef = useRef({
    totalCorrect,
    totalIncorrect,
    totalTyped,
    mode,
    duration,
    category,
  });
  latestSnapshotRef.current = {
    totalCorrect,
    totalIncorrect,
    totalTyped,
    mode,
    duration,
    category,
  };

  const finalizeSession = useCallback(
    (finalElapsedSeconds: number) => {
      const snap = latestSnapshotRef.current;
      const safeElapsed = Math.max(1, finalElapsedSeconds);
      const stats = calculateStats(
        snap.totalCorrect,
        snap.totalIncorrect,
        snap.totalTyped,
        safeElapsed
      );

      const durationLabel =
        snap.mode === 'test'
          ? DURATIONS.find((d) => d.value === snap.duration)?.label ??
            `${snap.duration / 60} min`
          : `Practice (${formatDurationReadable(safeElapsed)})`;

      const entry: HistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toISOString(),
        mode: snap.mode,
        durationSeconds: safeElapsed,
        durationLabel,
        category: snap.category,
        wpm: stats.wpm,
        cpm: stats.cpm,
        accuracy: stats.accuracy,
        errors: stats.errors,
        correctChars: stats.correctChars,
        totalTyped: stats.totalTyped,
      };

      setFinalResult(entry);
      setStatus('completed');
      setElapsedSeconds(safeElapsed);

      if (snap.totalTyped > 0) {
        onTestComplete(entry);
      }
    },
    [onTestComplete]
  );

  // Tick elapsed timer while running
  useEffect(() => {
    if (status !== 'running') return;

    const timer = window.setInterval(() => {
      if (!startTimeRef.current) return;
      const secs = Math.floor((Date.now() - startTimeRef.current) / 1000);
      setElapsedSeconds(secs);

      if (mode === 'test' && secs >= duration) {
        window.clearInterval(timer);
        finalizeSession(duration);
      }
    }, 250);

    return () => window.clearInterval(timer);
  }, [status, mode, duration, finalizeSession]);

  // Seamless passage continuation when user finishes the current passage before time runs out
  useEffect(() => {
    if (status !== 'running' || isComposing) return;
    if (
      targetGraphemes.length > 0 &&
      typedGraphemes.length >= targetGraphemes.length
    ) {
      setCompletedSegments((prev) => ({
        correct: prev.correct + currentEvaluation.correct,
        incorrect: prev.incorrect + currentEvaluation.incorrect,
        total: prev.total + currentEvaluation.total,
        passagesDone: prev.passagesDone + 1,
      }));
      setTypedText('');
      setPassageIndex((prev) => (prev + 1) % categoryPassages.length);
      setAdvanceNotice('Passage completed — seamlessly continuing with the next passage.');
      if (passageBoxRef.current) {
        passageBoxRef.current.scrollTop = 0;
      }
    }
  }, [
    status,
    isComposing,
    typedGraphemes.length,
    targetGraphemes.length,
    currentEvaluation.correct,
    currentEvaluation.incorrect,
    currentEvaluation.total,
    categoryPassages.length,
  ]);

  // Clear transient notices automatically
  useEffect(() => {
    if (!pasteNotice) return;
    const t = window.setTimeout(() => setPasteNotice(null), 3500);
    return () => window.clearTimeout(t);
  }, [pasteNotice]);

  useEffect(() => {
    if (!advanceNotice) return;
    const t = window.setTimeout(() => setAdvanceNotice(null), 3200);
    return () => window.clearTimeout(t);
  }, [advanceNotice]);

  // Auto-scroll passage container only by the minimum amount needed to keep active character visible
  const activeCharIndex = Math.min(typedGraphemes.length, Math.max(0, targetGraphemes.length - 1));
  useEffect(() => {
    const container = passageBoxRef.current;
    if (!container) return;

    // Always start at the very top on load, reset, new passage, or mode/duration/category change
    if (typedGraphemes.length === 0) {
      container.scrollTop = 0;
      return;
    }

    const activeEl = currentCharRef.current;
    if (!activeEl) return;

    const containerRect = container.getBoundingClientRect();
    const activeRect = activeEl.getBoundingClientRect();
    const relTop = activeRect.top - containerRect.top;
    const relBottom = activeRect.bottom - containerRect.top;
    const topBuffer = 12;
    const bottomBuffer = 20;

    if (relTop < topBuffer) {
      container.scrollTop = Math.max(0, container.scrollTop + relTop - topBuffer);
    } else if (relBottom > container.clientHeight - bottomBuffer) {
      container.scrollTop += relBottom - (container.clientHeight - bottomBuffer);
    }
  }, [activeCharIndex, typedGraphemes.length, currentPassage.id, status]);

  const resetSession = useCallback(
    (advancePassage: boolean) => {
      setStatus('idle');
      setTypedText('');
      setElapsedSeconds(0);
      startTimeRef.current = null;
      setCompletedSegments({ correct: 0, incorrect: 0, total: 0, passagesDone: 0 });
      setFinalResult(null);
      setPasteNotice(null);
      setAdvanceNotice(null);
      setCopied(false);

      if (advancePassage) {
        setPassageIndex((prev) => (prev + 1) % categoryPassages.length);
      }
      if (passageBoxRef.current) {
        passageBoxRef.current.scrollTop = 0;
      }

      window.requestAnimationFrame(() => {
        if (passageBoxRef.current) {
          passageBoxRef.current.scrollTop = 0;
        }
        textareaRef.current?.focus({ preventScroll: true });
      });
    },
    [categoryPassages.length, textareaRef]
  );

  const handleModeChange = (nextMode: TestMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    resetSession(false);
  };

  const handleDurationChange = (nextDuration: TestDuration) => {
    if (nextDuration === duration) return;
    setDuration(nextDuration);
    resetSession(false);
  };

  const handleCategoryChange = (nextCategory: PassageCategory) => {
    if (nextCategory === category) return;
    setCategory(nextCategory);
    setPassageIndex(0);
    setStatus('idle');
    setTypedText('');
    setElapsedSeconds(0);
    startTimeRef.current = null;
    setCompletedSegments({ correct: 0, incorrect: 0, total: 0, passagesDone: 0 });
    setFinalResult(null);
    setPasteNotice(null);
    setAdvanceNotice(null);
    setCopied(false);
    if (passageBoxRef.current) {
      passageBoxRef.current.scrollTop = 0;
    }
    window.requestAnimationFrame(() => {
      if (passageBoxRef.current) {
        passageBoxRef.current.scrollTop = 0;
      }
      textareaRef.current?.focus({ preventScroll: true });
    });
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (status === 'completed') return;
    const nextValue = e.target.value;

    if (status === 'idle' && nextValue.length > 0) {
      startTimeRef.current = Date.now();
      setStatus('running');
    }

    setTypedText(nextValue);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    if (mode === 'test') {
      e.preventDefault();
      setPasteNotice(
        'Pasting is disabled in Test mode so your WPM and accuracy reflect real typing.'
      );
    }
  };

  const handleFinishPractice = () => {
    if (status === 'completed') return;
    const currentElapsed =
      startTimeRef.current && status === 'running'
        ? Math.max(1, Math.floor((Date.now() - startTimeRef.current) / 1000))
        : 1;
    finalizeSession(currentElapsed);
  };

  const liveStats = useMemo(
    () => calculateStats(totalCorrect, totalIncorrect, totalTyped, elapsedSeconds),
    [totalCorrect, totalIncorrect, totalTyped, elapsedSeconds]
  );

  const timeDisplay =
    mode === 'test'
      ? formatTime(Math.max(0, duration - elapsedSeconds))
      : formatTime(elapsedSeconds);

  const progressPercent =
    mode === 'test'
      ? Math.min(100, (elapsedSeconds / duration) * 100)
      : targetGraphemes.length > 0
        ? Math.min(100, (typedGraphemes.length / targetGraphemes.length) * 100)
        : 0;

  const handleCopyResult = async () => {
    if (!finalResult) return;
    const summary = [
      `Bangla Typing Test Result — Ai ToolsE`,
      `Mode: ${finalResult.mode === 'test' ? 'Timed Test' : 'Practice'} (${finalResult.durationLabel})`,
      `Category: ${finalResult.category}`,
      `Speed: ${finalResult.wpm} WPM (${finalResult.cpm} CPM)`,
      `Accuracy: ${finalResult.accuracy}%`,
      `Characters: ${finalResult.correctChars} correct / ${finalResult.errors} errors / ${finalResult.totalTyped} typed`,
      `Practice at: https://banglatypingtest.aitoolse.com/`,
    ].join('\n');

    const ok = await copyTextToClipboard(summary);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  const remark = finalResult
    ? getPerformanceRemark(finalResult.wpm, finalResult.accuracy)
    : null;

  return (
    <section
      id="typing-workspace"
      aria-labelledby="tool-heading"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-6 pb-10 sm:px-6 sm:pt-8 lg:px-8"
    >
      {/* Hero / Tool Header */}
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h1
            id="tool-heading"
            className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Bangla Typing Test
          </h1>
          <p className="mt-1.5 text-base text-slate-600">
            Measure your Unicode Bangla typing speed and accuracy with Avro or Windows
            Bangla keyboard—built for beginners, office work, and exam practice.
          </p>
        </div>

        {/* Clean unboxed metadata line */}
        <div className="text-left md:text-right">
          <p className="text-xs font-medium text-slate-500 sm:text-sm">
            Free <span aria-hidden="true">·</span> No signup{' '}
            <span aria-hidden="true">·</span> Unicode Bangla{' '}
            <span aria-hidden="true">·</span> Govt Job &amp; BCS Practice
          </p>
          {presetNote && (
            <p className="mt-1 text-xs font-medium text-teal-800">{presetNote}</p>
          )}
        </div>
      </div>

      {/* Main Tool Surface */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
        {/* Controls Toolbar */}
        <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            {/* Mode Segmented Control */}
            <div
              role="group"
              aria-label="Typing mode"
              className="inline-flex rounded-lg bg-slate-100 p-1"
            >
              <button
                type="button"
                onClick={() => handleModeChange('test')}
                className={`whitespace-nowrap shrink-0 cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                  mode === 'test'
                    ? 'bg-white text-teal-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Test Mode
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('practice')}
                className={`whitespace-nowrap shrink-0 cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                  mode === 'practice'
                    ? 'bg-white text-teal-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Practice Mode
              </button>
            </div>

            {/* Duration Segmented Control (Test Mode) */}
            {mode === 'test' ? (
              <div
                role="group"
                aria-label="Test duration"
                className="inline-flex rounded-lg bg-slate-100 p-1"
              >
                {DURATIONS.map((d) => (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => handleDurationChange(d.value)}
                    className={`whitespace-nowrap shrink-0 cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                      duration === d.value
                        ? 'bg-white text-teal-800 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700">
                <Timer className="h-4 w-4" aria-hidden="true" />
                Untimed · Count-up timer
              </span>
            )}
          </div>

          {/* Category + Utility Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
            <div
              role="group"
              aria-label="Passage category"
              className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1"
            >
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={`whitespace-nowrap shrink-0 cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                    category === cat
                      ? 'bg-white text-teal-800 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => resetSession(true)}
                className="inline-flex whitespace-nowrap shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                <Shuffle className="h-4 w-4 text-slate-500" aria-hidden="true" />
                New Passage
              </button>
              <button
                type="button"
                onClick={() => resetSession(false)}
                className="inline-flex whitespace-nowrap shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                <RotateCcw className="h-4 w-4 text-slate-500" aria-hidden="true" />
                Restart
              </button>
            </div>
          </div>
        </div>

        {/* Live Stats Bar */}
        <div className="mt-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            <div className="rounded-xl bg-slate-50 px-3.5 py-2.5">
              <div className="text-xs font-medium text-slate-500">
                {mode === 'test' ? 'Time Left' : 'Elapsed'}
              </div>
              <div className="font-mono-tabular mt-0.5 text-xl font-semibold text-teal-800">
                {timeDisplay}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 px-3.5 py-2.5">
              <div className="text-xs font-medium text-slate-500">WPM</div>
              <div className="font-mono-tabular mt-0.5 text-xl font-semibold text-slate-900">
                {liveStats.wpm}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 px-3.5 py-2.5">
              <div className="text-xs font-medium text-slate-500">CPM</div>
              <div className="font-mono-tabular mt-0.5 text-xl font-semibold text-slate-900">
                {liveStats.cpm}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 px-3.5 py-2.5">
              <div className="text-xs font-medium text-slate-500">Accuracy</div>
              <div className="font-mono-tabular mt-0.5 text-xl font-semibold text-emerald-700">
                {liveStats.totalTyped > 0 ? `${liveStats.accuracy}%` : '—'}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 px-3.5 py-2.5">
              <div className="text-xs font-medium text-slate-500">Errors</div>
              <div
                className={`font-mono-tabular mt-0.5 text-xl font-semibold ${
                  liveStats.errors > 0 ? 'text-rose-700' : 'text-slate-900'
                }`}
              >
                {liveStats.errors}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 px-3.5 py-2.5">
              <div className="text-xs font-medium text-slate-500">Correct</div>
              <div className="font-mono-tabular mt-0.5 text-xl font-semibold text-emerald-700">
                {liveStats.correctChars}
              </div>
            </div>

            <div className="col-span-2 rounded-xl bg-slate-50 px-3.5 py-2.5 sm:col-span-2 lg:col-span-1">
              <div className="text-xs font-medium text-slate-500">Typed</div>
              <div className="font-mono-tabular mt-0.5 text-xl font-semibold text-slate-900">
                {liveStats.totalTyped}
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div
            className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuenow={Math.round(progressPercent)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={mode === 'test' ? 'Test time progress' : 'Passage progress'}
          >
            <div
              className="h-full bg-teal-600 transition-transform duration-200 ease-out"
              style={{
                width: '100%',
                transform: `translateX(-${100 - progressPercent}%)`,
              }}
            />
          </div>
        </div>

        {/* Completed Results Panel OR Active Passage + Input */}
        {status === 'completed' && finalResult ? (
          <div
            className="mt-6 rounded-xl border border-teal-200 bg-teal-50/40 p-5 sm:p-7"
            aria-live="polite"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-teal-800">
                  {finalResult.mode === 'test' ? 'Test Complete' : 'Practice Complete'} ·{' '}
                  {finalResult.category} · {finalResult.durationLabel}
                </p>
                <h2 className="mt-1 text-2xl font-bold text-slate-900">
                  {remark?.level ?? 'Session Summary'}
                </h2>
                <p className="mt-1 max-w-2xl text-sm text-slate-600">
                  {remark?.summary}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => resetSession(false)}
                  className="inline-flex whitespace-nowrap shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Retake
                </button>
                <button
                  type="button"
                  onClick={() => resetSession(true)}
                  className="inline-flex whitespace-nowrap shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  New Test
                </button>
                <button
                  type="button"
                  onClick={handleCopyResult}
                  className="inline-flex whitespace-nowrap shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                      <span className="text-emerald-700">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      Copy Result
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Result Metrics Grid */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-xs font-medium text-slate-500">Net WPM</div>
                <div className="font-mono-tabular mt-1 text-2xl font-bold text-teal-800">
                  {finalResult.wpm}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-xs font-medium text-slate-500">CPM</div>
                <div className="font-mono-tabular mt-1 text-2xl font-bold text-slate-900">
                  {finalResult.cpm}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-xs font-medium text-slate-500">Accuracy</div>
                <div className="font-mono-tabular mt-1 text-2xl font-bold text-emerald-700">
                  {finalResult.accuracy}%
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-xs font-medium text-slate-500">Correct Chars</div>
                <div className="font-mono-tabular mt-1 text-2xl font-bold text-emerald-700">
                  {finalResult.correctChars}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-xs font-medium text-slate-500">Errors</div>
                <div className="font-mono-tabular mt-1 text-2xl font-bold text-rose-700">
                  {finalResult.errors}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-xs font-medium text-slate-500">Total Typed</div>
                <div className="font-mono-tabular mt-1 text-2xl font-bold text-slate-900">
                  {finalResult.totalTyped}
                </div>
              </div>
            </div>

            {/* Cautious Govt-Job Readiness Note */}
            <div className="mt-5 rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs leading-relaxed text-slate-600">
              <strong className="font-semibold text-slate-800">
                Govt Job &amp; Exam Practice Note:
              </strong>{' '}
              This tool measures your Unicode Bangla typing fluency for self-assessment
              and daily practice. Official recruitment tests vary by department—always
              check your specific exam circular for exact speed benchmarks, error
              penalties, and whether Unicode or Bijoy Classic layout is required.
            </div>
          </div>
        ) : (
          <>
            {/* Passage Header Info */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-700">
                  {currentPassage.category}
                </span>
                <span aria-hidden="true">·</span>
                <span lang="bn" className="font-bangla text-sm text-slate-700">
                  {currentPassage.titleBn}
                </span>
              </div>
              <span>
                {status === 'idle'
                  ? 'Timer starts on your first typed character'
                  : mode === 'test'
                    ? 'Test in progress'
                    : 'Practice session active'}
              </span>
            </div>

            {/* Bangla Passage Display Box */}
            <div
              ref={passageBoxRef}
              onClick={() => textareaRef.current?.focus({ preventScroll: true })}
              lang="bn"
              aria-label="Bangla typing passage"
              className="font-bangla relative mt-2.5 max-h-56 cursor-text overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xl leading-[2.1] tracking-normal text-slate-700 select-none sm:max-h-64 sm:p-6 sm:text-2xl sm:leading-[2.15]"
            >
              {targetGraphemes.map((grapheme, index) => {
                const state = currentEvaluation.states[index];
                const isCurrent = index === typedGraphemes.length;

                let cls = 'text-slate-700';
                if (state === 'correct') {
                  cls = 'text-emerald-700';
                } else if (state === 'incorrect') {
                  cls =
                    'rounded-xs bg-rose-100 text-rose-800 underline decoration-rose-500 decoration-2 underline-offset-4';
                } else if (isCurrent) {
                  cls = isComposing
                    ? 'rounded-xs bg-amber-100 text-slate-900 border-b-2 border-amber-600'
                    : 'rounded-xs bg-teal-100 text-teal-950 border-b-2 border-teal-700';
                }

                return (
                  <span
                    key={`${currentPassage.id}-${index}`}
                    ref={isCurrent ? currentCharRef : undefined}
                    className={cls}
                  >
                    {grapheme}
                  </span>
                );
              })}
            </div>

            {/* Seamless Advance or Paste Notices */}
            {advanceNotice && (
              <div
                role="status"
                aria-live="polite"
                className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-800"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{advanceNotice}</span>
              </div>
            )}

            {pasteNotice && (
              <div
                role="alert"
                aria-live="assertive"
                className="mt-3 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-800"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{pasteNotice}</span>
              </div>
            )}

            {/* Real Visible Textarea for Unicode IME Input */}
            <div className="mt-4">
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="bangla-typing-input"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700"
                >
                  <Keyboard className="h-4 w-4 text-teal-700" aria-hidden="true" />
                  Type the passage above in Unicode Bangla
                </label>
                <span className="text-xs text-slate-500">
                  Avro / Windows Bangla IME supported · Backspace enabled
                </span>
              </div>

              <textarea
                id="bangla-typing-input"
                ref={textareaRef}
                lang="bn"
                rows={4}
                value={typedText}
                onChange={handleTextareaChange}
                onPaste={handlePaste}
                onCompositionStart={() => setIsComposing(true)}
                onCompositionEnd={() => setIsComposing(false)}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder="এখানে বাংলায় টাইপ করা শুরু করুন... (Avro বা Windows Bangla কীবোর্ড চালু রাখুন)"
                className="font-bangla w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-lg leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none sm:text-xl"
              />
            </div>

            {/* Practice Mode Action Row */}
            {mode === 'practice' && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <p className="text-xs text-slate-500">
                  Practice at your own pace. Finish whenever you want to inspect your
                  WPM and accuracy.
                </p>
                <button
                  type="button"
                  onClick={handleFinishPractice}
                  disabled={totalTyped === 0}
                  className="inline-flex whitespace-nowrap shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                >
                  <Flag className="h-4 w-4" aria-hidden="true" />
                  Finish &amp; See Result
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Beginner Tips Panel (Shown in Practice Mode) */}
      {mode === 'practice' && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-slate-900">
              Beginner Bangla Typing Guide
            </h2>
            <p className="text-sm text-slate-600">
              Quick reference for home-row placement, common conjuncts (যুক্তাক্ষর), and
              Unicode keyboard switching.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {PRACTICE_TIPS.map((group) => (
              <div key={group.title} className="rounded-xl bg-slate-50 p-4">
                <h3 className="text-sm font-semibold text-slate-900">{group.title}</h3>
                <p className="mt-0.5 text-xs text-teal-700">{group.subtitle}</p>
                <ul
                  lang="bn"
                  className="font-bangla mt-3 list-disc space-y-2 pl-4 text-sm leading-relaxed text-slate-700 marker:text-teal-700"
                >
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
