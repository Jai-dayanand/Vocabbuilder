"use client";

import { useEffect, useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import { loadDemoState } from "@/lib/demo-store";
import { calculateLearningAnalytics } from "@/lib/learning-analytics";

export default function DemoAnalyticsPage() {
  const [state, setState] = useState(() => loadDemoState());

  useEffect(() => setState(loadDemoState()), []);

  const analytics = useMemo(
    () =>
      calculateLearningAnalytics(
        state.words.map((word) => ({
          ...word,
          learningHistory: state.events
            .filter((event) => event.wordId === word.id)
            .map((event) => ({
              correct: event.correct,
              timestamp: event.timestamp,
              responseTimeMs: event.responseTimeMs ?? 0,
            })),
        }))
      ),
    [state]
  );
  const maxActivity = Math.max(1, ...analytics.dailyActivity.map((day) => day.attempts));

  return (
    <AppShell demo>
      <div className="mx-auto max-w-7xl px-5 py-8 md:px-8">
        <header className="mb-8">
          <p className="text-sm text-amber-400">Demo data · stored in this browser</p>
          <h1 className="mt-1 text-3xl font-semibold">Learning analytics</h1>
        </header>
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Metric label="Vocabulary" value={analytics.totalWords} />
          <Metric label="Recall accuracy" value={`${analytics.accuracy}%`} />
          <Metric label="Due to study" value={analytics.due} />
          <Metric label="Recorded attempts" value={analytics.attempts} />
        </section>
        <section className="mt-5 grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6">
            <h2 className="font-medium">Study activity · last 7 days</h2>
            <div className="mt-6 grid h-40 grid-cols-7 items-end gap-3">
              {analytics.dailyActivity.map((day) => (
                <div key={day.date} className="flex h-full flex-col items-center justify-end gap-2">
                  <span className="text-xs text-slate-500">{day.attempts || ""}</span>
                  <div
                    className="w-full rounded-t bg-blue-500"
                    title={`${day.attempts} attempts, ${day.correct} correct`}
                    style={{ height: `${Math.max(day.attempts ? 8 : 2, (day.attempts / maxActivity) * 100)}%` }}
                  />
                  <span className="text-[10px] text-slate-500">{new Date(`${day.date}T12:00:00`).toLocaleDateString(undefined, { weekday: "short" })}</span>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-slate-500">
              Average response time: {analytics.averageResponseTimeMs ? `${(analytics.averageResponseTimeMs / 1000).toFixed(1)} sec` : "No recorded data"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6">
            <h2 className="font-medium">Mastery distribution</h2>
            <div className="mt-4 space-y-3">
              {Object.entries(analytics.distribution).map(([status, count]) => (
                <div key={status}>
                  <div className="mb-1 flex justify-between text-xs text-slate-400">
                    <span>{status.replace("_", " ")}</span><span>{count}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-800">
                    <div className="h-1.5 rounded-full bg-blue-500" style={{ width: `${(count / analytics.totalWords) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="mt-4 rounded-xl border border-slate-800 bg-slate-900/40 p-6">
          <h2 className="font-medium">Words to revisit</h2>
          {analytics.frequentlyMissed.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No incorrect recall attempts recorded yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-800">
              {analytics.frequentlyMissed.map((item) => (
                <li key={item.word} className="flex justify-between py-3 text-sm">
                  <span>{item.word}</span><span className="text-slate-500">{item.incorrectAttempts} missed</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5"><p className="text-2xl font-semibold">{value}</p><p className="mt-1 text-xs text-slate-500">{label}</p></div>;
}
