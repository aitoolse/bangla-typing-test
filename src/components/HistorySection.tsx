import React, { useMemo, useState } from 'react';
import { Award, BarChart3, Lock, Trash2 } from 'lucide-react';
import { HistoryEntry } from '../types/typing';

interface HistorySectionProps {
  history: HistoryEntry[];
  onClearHistory: () => void;
}

export const HistorySection: React.FC<HistorySectionProps> = ({
  history,
  onClearHistory,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  const recentTen = useMemo(() => history.slice(0, 10), [history]);

  // Chronological order (oldest -> newest) for the trend bar chart
  const chartEntries = useMemo(() => [...recentTen].reverse(), [recentTen]);

  const bestWpm = useMemo(
    () => (history.length > 0 ? Math.max(...history.map((h) => h.wpm)) : 0),
    [history]
  );

  const bestAccuracy = useMemo(
    () => (history.length > 0 ? Math.max(...history.map((h) => h.accuracy)) : 0),
    [history]
  );

  const maxChartWpm = useMemo(
    () => Math.max(20, ...chartEntries.map((h) => h.wpm)),
    [chartEntries]
  );

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  return (
    <section
      aria-labelledby="history-heading"
      className="mx-auto max-w-6xl px-4 pb-12 sm:px-6 lg:px-8"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              id="history-heading"
              className="text-xl font-bold tracking-tight text-slate-900"
            >
              Your Local Typing History
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 sm:text-sm">
              <Lock className="h-3.5 w-3.5 shrink-0 text-teal-700" aria-hidden="true" />
              <span>
                Saved strictly in your browser (localStorage). No typing data leaves
                your device.
              </span>
            </p>
          </div>

          {history.length > 0 && (
            <div className="flex items-center gap-2">
              {confirmClear ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onClearHistory();
                      setConfirmClear(false);
                    }}
                    className="whitespace-nowrap shrink-0 cursor-pointer rounded-lg bg-rose-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
                  >
                    Confirm Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="whitespace-nowrap shrink-0 cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex whitespace-nowrap shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear History
                </button>
              )}
            </div>
          )}
        </div>

        {history.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm font-medium text-slate-700">
              No completed typing tests yet.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Finish a timed test or click &ldquo;Finish &amp; See Result&rdquo; in
              Practice mode to track your WPM and accuracy here.
            </p>
          </div>
        ) : (
          <>
            {/* Summary Highlights + Simple Bar Visualization */}
            <div className="mt-5 grid gap-5 lg:grid-cols-12">
              <div className="grid grid-cols-2 gap-3 lg:col-span-4 lg:grid-cols-1">
                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <Award className="h-4 w-4 text-teal-700" aria-hidden="true" />
                    Best Speed
                  </div>
                  <div className="font-mono-tabular mt-1 text-2xl font-bold text-teal-800">
                    {bestWpm} <span className="text-sm font-medium text-slate-500">WPM</span>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <BarChart3 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    Best Accuracy
                  </div>
                  <div className="font-mono-tabular mt-1 text-2xl font-bold text-emerald-700">
                    {bestAccuracy}%
                  </div>
                </div>
              </div>

              {/* Simple Bar Visualization of Last 10 Tests */}
              <div className="rounded-xl bg-slate-50 p-4 lg:col-span-8">
                <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">
                    Recent WPM Trend (Last {chartEntries.length}{' '}
                    {chartEntries.length === 1 ? 'Test' : 'Tests'})
                  </span>
                  <span>Oldest to newest</span>
                </div>

                <div
                  className="flex h-36 items-end gap-2 sm:gap-3"
                  role="img"
                  aria-label="Bar chart showing WPM across your most recent typing tests"
                >
                  {chartEntries.map((entry, idx) => {
                    const heightPct = Math.max(10, Math.round((entry.wpm / maxChartWpm) * 100));
                    return (
                      <div
                        key={entry.id}
                        title={`${entry.wpm} WPM · ${entry.accuracy}% accuracy · ${entry.category}`}
                        className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                      >
                        <span className="font-mono-tabular text-[11px] font-semibold text-slate-700">
                          {entry.wpm}
                        </span>
                        <div className="flex h-24 w-full items-end justify-center">
                          <div
                            className="w-full max-w-[34px] rounded-t-md bg-teal-600 transition-opacity hover:opacity-85"
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                        <span className="font-mono-tabular text-[10px] text-slate-500">
                          #{idx + 1}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Last 10 Results Table */}
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-2.5 pr-4">Date &amp; Time</th>
                    <th className="px-3 py-2.5">Mode</th>
                    <th className="px-3 py-2.5">Duration</th>
                    <th className="px-3 py-2.5">Category</th>
                    <th className="px-3 py-2.5 text-right">WPM</th>
                    <th className="px-3 py-2.5 text-right">CPM</th>
                    <th className="px-3 py-2.5 text-right">Accuracy</th>
                    <th className="py-2.5 pl-3 text-right">Errors</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentTen.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-4 text-xs text-slate-600">
                        {formatDate(item.timestamp)}
                      </td>
                      <td className="px-3 py-3 text-xs font-medium capitalize text-slate-700">
                        {item.mode}
                      </td>
                      <td className="px-3 py-3 text-xs text-slate-600">
                        {item.durationLabel}
                      </td>
                      <td className="px-3 py-3 text-xs font-medium text-slate-800">
                        {item.category}
                      </td>
                      <td className="font-mono-tabular px-3 py-3 text-right font-semibold text-teal-800">
                        {item.wpm}
                      </td>
                      <td className="font-mono-tabular px-3 py-3 text-right text-slate-700">
                        {item.cpm}
                      </td>
                      <td className="font-mono-tabular px-3 py-3 text-right font-medium text-emerald-700">
                        {item.accuracy}%
                      </td>
                      <td
                        className={`font-mono-tabular py-3 pl-3 text-right ${
                          item.errors > 0 ? 'text-rose-700' : 'text-slate-600'
                        }`}
                      >
                        {item.errors}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
