"use client";

import Link from "next/link";
import { ArrowRight, Brain, ChartNoAxesColumnIncreasing, Layers3, RefreshCw } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function LandingPage() {
  const { user, loading } = useAuth();
  const primaryHref = !loading && user ? "/dashboard" : "/demo";
  const primaryLabel = !loading && user ? "Open dashboard" : "Try the live demo";

  return (
    <div className="min-h-screen bg-[#f9fbfd] text-[#111827]">
      <header className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#2563eb] text-white"><Brain className="h-4 w-4" /></span>
          Lexora
        </Link>
        <nav className="flex items-center gap-2">
          <Link href={!loading && user ? "/dashboard" : "/login"} className="px-3 py-2 text-sm text-[#2563eb] hover:text-[#1d4ed8]">
            {!loading && user ? "Workspace" : "Sign in"}
          </Link>
          <Link href={primaryHref} className="rounded-lg bg-[#111827] px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-[#1f2937]">
            {!loading && user ? "Dashboard" : "Try demo"}
          </Link>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-16 md:px-8 lg:grid-cols-[1fr_0.85fr] lg:pt-24">
          <div>
            <p className="mb-5 text-sm font-medium text-[#2563eb]">Adaptive GRE vocabulary</p>
            <h1 className="max-w-3xl text-5xl font-semibold leading-[1.02] tracking-[-0.045em] text-[#111827] md:text-7xl">
              Learn words. Remember them.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-[#64748b]">
              Lexora builds a focused review plan from your real recall performance, then adapts after every answer.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={primaryHref} className="inline-flex items-center gap-2 rounded-lg bg-[#2563eb] px-5 py-3 text-sm font-medium text-white shadow-sm hover:bg-[#1d4ed8]">
                {primaryLabel} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href={!loading && user ? "/dashboard" : "/login"} className="inline-flex items-center rounded-lg border border-[#dbe3ec] bg-white px-5 py-3 text-sm font-medium text-[#334155] shadow-sm hover:bg-[#f8fafc]">
                {!loading && user ? "Continue learning" : "Get started"}
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-[#dde6ef] bg-[#f2f6fa] p-4 shadow-[0_24px_70px_rgba(37,99,235,0.09)]">
            <div className="overflow-hidden rounded-xl border border-[#dbe3ec] bg-white">
              <div className="flex h-11 items-center border-b border-[#edf1f5] px-4">
                <div className="flex gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#cbd5e1]" /><span className="h-2.5 w-2.5 rounded-full bg-[#cbd5e1]" /><span className="h-2.5 w-2.5 rounded-full bg-[#cbd5e1]" /></div>
              </div>
              <div className="grid grid-cols-[140px_1fr]">
                <div className="hidden border-r border-[#edf1f5] p-3 sm:block">
                  {["Overview","Vocabulary","Adaptive study","Analytics"].map((item, i) => (
                    <div key={item} className={`mb-1 rounded-md px-2 py-2 text-xs ${i === 2 ? "bg-[#eff6ff] text-[#2563eb]" : "text-[#64748b]"}`}>{item}</div>
                  ))}
                </div>
                <div className="p-5 md:p-7">
                  <p className="text-xs text-[#94a3b8]">Adaptive review</p>
                  <p className="mt-8 text-center text-3xl font-semibold text-[#111827]">Aberrant</p>
                  <p className="mx-auto mt-3 max-w-xs text-center text-sm leading-6 text-[#64748b]">Departing from an accepted standard</p>
                  <div className="mt-8 grid grid-cols-3 gap-2">
                    {["Again","Hard","Good"].map((item, i) => <button key={item} className={`rounded-md border py-2 text-xs ${i === 2 ? "border-[#2563eb] bg-[#2563eb] text-white" : "border-[#dbe3ec] bg-white text-[#475569]"}`}>{item}</button>)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-[#e5eaf0] bg-[#fbfcfd]">
          <div className="mx-auto grid max-w-7xl gap-px bg-[#e5eaf0] px-0 md:grid-cols-3 md:px-8">
            {[
              { icon: RefreshCw, title: "Adaptive scheduling", text: "Recall results update your next review interval immediately." },
              { icon: Layers3, title: "Multiple study modes", text: "Flashcards, multiple choice, and contextual GRE-style questions." },
              { icon: ChartNoAxesColumnIncreasing, title: "Measurable progress", text: "Analytics are calculated from saved study interactions." },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="bg-white px-5 py-10 md:px-8">
                <Icon className="h-5 w-5 text-[#2563eb]" />
                <h2 className="mt-5 font-semibold text-[#111827]">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-[#64748b]">{text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
