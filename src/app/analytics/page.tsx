"use client";

import { useEffect, useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/contexts/AuthContext";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AnalyticsWord, calculateLearningAnalytics } from "@/lib/learning-analytics";

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [words, setWords] = useState<AnalyticsWord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    getDocs(query(collection(db, "gre_words"), where("userId", "==", user.uid)))
      .then((snapshot) =>
        setWords(snapshot.docs.map((item) => {
          const data = item.data();
          return {
            id: item.id,
            word: data.word,
            definition: data.definition,
            learning: data.learning,
            learningHistory: Array.isArray(data.learningHistory) ? data.learningHistory : [],
          };
        }))
      )
      .catch((loadError) => {
        console.error("Failed to load analytics:", loadError);
        setError("Could not load learning analytics. Please try again.");
      })
      .finally(() => setLoading(false));
  }, [user]);

  const analytics = useMemo(() => calculateLearningAnalytics(words), [words]);
  const maxActivity = Math.max(1, ...analytics.dailyActivity.map((day) => day.attempts));

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="mx-auto max-w-7xl px-5 py-8 md:px-8">
          <header className="mb-8">
            <p className="text-sm text-blue-400">Based on saved recall results</p>
            <h1 className="mt-1 text-3xl font-semibold">Learning analytics</h1>
          </header>
          {loading ? (
            <p className="rounded-xl border border-slate-800 p-8 text-slate-400">Loading analytics...</p>
          ) : error ? (
            <p role="alert" className="rounded-xl border border-red-900 bg-red-950/30 p-5 text-red-300">{error}</p>
          ) : (
            <>
              <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Metric label="Vocabulary" value={analytics.totalWords} />
                <Metric label="Recall accuracy" value={`${analytics.accuracy}%`} />
                <Metric label="Due to study" value={analytics.due} />
                <Metric label="Recorded attempts" value={analytics.attempts} />
              </section>
              <section className="mt-5 grid gap-4 lg:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6">
                  <h2 className="font-medium">Study activity · last 7 days</h2>
                  {analytics.attempts === 0 ? (
                    <p className="mt-5 text-sm text-slate-500">Activity will appear after you mark recall results in a study session.</p>
                  ) : (
                    <div className="mt-6 grid h-40 grid-cols-7 items-end gap-3">
                      {analytics.dailyActivity.map((day) => (
                        <div key={day.date} className="flex h-full flex-col items-center justify-end gap-2">
                          <span className="text-xs text-slate-500">{day.attempts || ""}</span>
                          <div
                            title={`${day.attempts} attempts, ${day.correct} correct`}
                            className="w-full rounded-t bg-blue-500"
                            style={{ height: `${Math.max(day.attempts ? 8 : 2, (day.attempts / maxActivity) * 100)}%` }}
                          />
                          <span className="text-[10px] text-slate-500">{new Date(`${day.date}T12:00:00`).toLocaleDateString(undefined, { weekday: "short" })}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="mt-4 text-xs text-slate-500">Average response time: {analytics.averageResponseTimeMs ? `${(analytics.averageResponseTimeMs / 1000).toFixed(1)} sec` : "No recorded data"}</p>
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
                          <div className="h-1.5 rounded-full bg-blue-500" style={{ width: `${analytics.totalWords ? (count / analytics.totalWords) * 100 : 0}%` }} />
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
            </>
          )}
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5"><p className="text-2xl font-semibold">{value}</p><p className="mt-1 text-xs text-slate-500">{label}</p></div>;
}
