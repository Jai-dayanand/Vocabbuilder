"use client";

import { useEffect, useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import Link from "next/link";
import { ArrowLeft, Check, RotateCcw, X } from "lucide-react";
import { loadDemoState, recordDemoAnswer } from "@/lib/demo-store";
import { buildStudyQueue, LearningWord } from "@/lib/learning-engine";

export default function DemoStudyPage() {
  const [state, setState] = useState(() => loadDemoState());
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [startedAt, setStartedAt] = useState(Date.now());
  const [correctCount, setCorrectCount] = useState(0);
  const [complete, setComplete] = useState(false);

  useEffect(() => setState(loadDemoState()), []);

  const queue = useMemo(() => buildStudyQueue(state.words as LearningWord[], 12), [state.words]);
  const current = queue[index];

  const answer = (correct: boolean) => {
    if (!current) return;
    setState(recordDemoAnswer(state, current.id, {
      correct,
      responseTimeMs: Date.now() - startedAt,
      difficulty: correct ? "good" : "again",
    }));
    if (correct) setCorrectCount((count) => count + 1);
    if (index + 1 >= queue.length) setComplete(true);
    else {
      setIndex((value) => value + 1);
      setRevealed(false);
      setStartedAt(Date.now());
    }
  };

  if (complete) {
    return (
      <AppShell demo>
        <div className="mx-auto max-w-xl px-5 py-20 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-500/10 text-emerald-400"><Check className="h-7 w-7" /></div>
          <h1 className="mt-6 text-3xl font-semibold">Session complete</h1>
          <p className="mt-3 text-slate-400">{correctCount} of {queue.length} words recalled correctly</p>
          <div className="mt-8 grid grid-cols-2 gap-3">
            <Link href="/demo" className="rounded-lg border border-slate-700 px-4 py-3 text-sm">View analytics</Link>
            <button onClick={() => { setIndex(0); setCorrectCount(0); setComplete(false); setRevealed(false); }} className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm">
              <RotateCcw className="h-4 w-4" /> Study again
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  if (!current) {
    return <AppShell demo><div className="p-10 text-slate-400">Preparing adaptive session...</div></AppShell>;
  }

  return (
    <AppShell demo>
      <div className="mx-auto max-w-3xl px-5 py-6 md:px-8">
        <header className="flex items-center justify-between">
          <Link href="/demo" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"><ArrowLeft className="h-4 w-4" /> Demo library</Link>
          <span className="text-sm text-slate-500">{index + 1} / {queue.length}</span>
        </header>
        <div className="mt-5 h-1 rounded-full bg-slate-800"><div className="h-1 rounded-full bg-blue-500" style={{ width: `${((index + 1) / queue.length) * 100}%` }} /></div>

        <section className="mt-10 min-h-[420px] rounded-2xl border border-slate-800 bg-slate-900/30 p-6 md:p-10">
          <p className="text-xs uppercase tracking-widest text-slate-500">Recall the meaning</p>
          <h1 className="mt-16 text-center text-5xl font-semibold tracking-tight">{current.word}</h1>
          {revealed && (
            <div className="mt-8 text-center">
              <p className="text-lg text-slate-300">{current.definition}</p>
              <p className="mt-4 text-sm text-slate-500">{state.words.find((word) => word.id === current.id)?.example}</p>
            </div>
          )}
          <div className="mt-16">
            {!revealed ? (
              <button onClick={() => setRevealed(true)} className="mx-auto block rounded-lg border border-slate-700 px-5 py-3 text-sm hover:bg-slate-800">Reveal meaning</button>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => answer(false)} className="flex items-center justify-center gap-2 rounded-lg border border-red-500/30 py-3 text-sm text-red-300 hover:bg-red-500/10"><X className="h-4 w-4" /> Incorrect</button>
                <button onClick={() => answer(true)} className="flex items-center justify-center gap-2 rounded-lg border border-emerald-500/30 py-3 text-sm text-emerald-300 hover:bg-emerald-500/10"><Check className="h-4 w-4" /> Correct</button>
              </div>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
