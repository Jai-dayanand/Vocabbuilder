"use client";

import { useEffect, useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import Link from "next/link";
import { ArrowRight, RotateCcw, Search } from "lucide-react";
import { loadDemoState, resetDemoState } from "@/lib/demo-store";
import { normalizeLearning } from "@/lib/learning-engine";

export default function DemoPage() {
  const [state, setState] = useState(() => loadDemoState());
  const [search, setSearch] = useState("");

  useEffect(() => setState(loadDemoState()), []);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return state.words
      .filter((word) => !term || word.word.toLowerCase().includes(term) || word.definition.toLowerCase().includes(term))
      .sort((a, b) => a.word.localeCompare(b.word));
  }, [search, state.words]);

  const mastered = state.words.filter((word) => normalizeLearning(word.learning).status === "mastered").length;
  const attention = state.words.filter((word) => normalizeLearning(word.learning).status === "needs_attention").length;

  return (
    <AppShell demo>
      <div className="mx-auto max-w-7xl px-5 py-8 md:px-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-amber-400">Demo workspace · sample data</p>
            <h1 className="mt-1 text-3xl font-semibold">Your vocabulary</h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setState(resetDemoState())}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-900"
            >
              <RotateCcw className="h-4 w-4" /> Reset
            </button>
            <Link href="/demo/study" className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium hover:bg-blue-500">
              Start learning <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </header>

        <section className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            ["Total vocabulary", state.words.length],
            ["Mastered", mastered],
            ["Needs attention", attention],
            ["Quiz answers", state.events.length],
          ].map(([label, value]) => (
            <div key={String(label)} className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
              <p className="text-2xl font-semibold">{value}</p>
              <p className="mt-1 text-xs text-slate-500">{label}</p>
            </div>
          ))}
        </section>

        <div className="relative mt-8 max-w-lg">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search 100 GRE words"
            className="h-11 w-full rounded-lg border border-slate-800 bg-slate-950 pl-10 pr-4 text-sm outline-none focus:border-blue-600"
          />
        </div>

        <section className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {visible.slice(0, 60).map((word) => {
            const learning = normalizeLearning(word.learning);
            return (
              <article key={word.id} className="rounded-xl border border-slate-800 p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-semibold">{word.word}</h2>
                  <span className="rounded-full border border-slate-700 px-2 py-1 text-[10px] text-slate-400">{learning.status.replace("_", " ")}</span>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-400">{word.definition}</p>
                <div className="mt-4 h-1.5 rounded-full bg-slate-800"><div className="h-1.5 rounded-full bg-blue-500" style={{ width: `${learning.masteryScore}%` }} /></div>
              </article>
            );
          })}
        </section>
      </div>
    </AppShell>
  );
}
