"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import AppShell from "@/components/AppShell";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import { classifyWord, LearningWord } from "@/lib/learning-engine";
import Link from "next/link";
import { ArrowRight, BookOpen, Brain, Library, Target, TrendingUp } from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();
  const [words, setWords] = useState<LearningWord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    getDocs(query(collection(db, "gre_words"), where("userId", "==", user.uid)))
      .then((snapshot) =>
        setWords(
          snapshot.docs.map((item) => {
            const data = item.data();
            return {
              id: item.id,
              word: data.word,
              definition: data.definition,
              learning: data.learning,
            };
          })
        )
      )
      .finally(() => setLoading(false));
  }, [user]);

  const mastered = words.filter((word) => classifyWord(word.learning) === "mastered").length;
  const learning = words.filter((word) => classifyWord(word.learning) === "learning").length;
  const attention = words.filter((word) => classifyWord(word.learning) === "needs_attention").length;

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="mx-auto max-w-7xl px-5 py-8 md:px-8">
          <header className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-sm text-blue-400">Learning overview</p>
              <h1 className="mt-1 text-3xl font-semibold tracking-tight">Good to see you.</h1>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/library" className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-900">
                <Library className="h-4 w-4" /> Vocabulary
              </Link>
              <Link href="/study" className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium hover:bg-blue-500">
                Start learning <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </header>

          {loading ? (
            <div className="rounded-xl border border-slate-800 p-10 text-slate-500">Loading learning data...</div>
          ) : (
            <>
              <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Metric icon={BookOpen} label="Total words" value={words.length} />
                <Metric icon={Target} label="Mastered" value={mastered} />
                <Metric icon={Brain} label="Learning" value={learning} />
                <Metric icon={TrendingUp} label="Needs attention" value={attention} />
              </section>

              <section className="mt-6 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
                <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6">
                  <h2 className="font-semibold">Recommended next session</h2>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
                    Lexora will prioritize overdue and frequently missed words while balancing new vocabulary.
                  </p>
                  <Link href="/study" className="mt-5 inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800">
                    Build adaptive session <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6">
                  <h2 className="font-semibold">Daily goal</h2>
                  <p className="mt-5 text-3xl font-semibold">20 <span className="text-base font-normal text-slate-500">words</span></p>
                  <div className="mt-4 h-2 rounded-full bg-slate-800"><div className="h-2 w-0 rounded-full bg-blue-500" /></div>
                </div>
              </section>
            </>
          )}
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}

function Metric({ icon: Icon, label, value }: { icon: typeof BookOpen; label: string; value: number }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
      <Icon className="h-4 w-4 text-slate-500" />
      <p className="mt-5 text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{label}</p>
    </div>
  );
}
