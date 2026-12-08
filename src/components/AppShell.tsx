"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  BarChart3,
  Brain,
  FileUp,
  LayoutDashboard,
  Library,
  LogIn,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const nav = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/library", label: "Vocabulary Library", icon: Library },
  { href: "/study", label: "Adaptive Study", icon: Brain },
  { href: "/extract", label: "Document Import", icon: FileUp },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
];

export default function AppShell({
  children,
  demo = false,
}: {
  children: React.ReactNode;
  demo?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [signOutError, setSignOutError] = useState("");

  const handleSignOut = async () => {
    try {
      await signOut();
      router.replace("/login");
    } catch (error) {
      console.error("Could not sign out:", error);
      setSignOutError("Could not sign out. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-slate-800 bg-slate-950 px-4 py-5 lg:flex lg:flex-col">
        <Link href={demo ? "/demo" : "/dashboard"} className="flex items-center gap-3 px-2">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-600">
            <Brain className="h-5 w-5" />
          </span>
          <div>
            <p className="font-semibold tracking-tight">Lexora</p>
            <p className="text-xs text-slate-500">{demo ? "Demo workspace" : "Learning workspace"}</p>
          </div>
        </Link>
        <nav className="mt-8 space-y-1" aria-label="Primary navigation">
          {nav.map((item) => {
            const Icon = item.icon;
            const href = demo
              ? item.href === "/analytics"
                ? "/demo/analytics"
                : item.href === "/library"
                  ? "/demo"
                  : item.href
              : item.href;
            const active = pathname === href;
            return (
              <Link
                key={item.label}
                href={href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                  active ? "bg-slate-800 text-white" : "text-slate-400 hover:bg-slate-900 hover:text-slate-100"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto space-y-2">
          {demo && (
            <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs text-amber-200">
              Demo data — stored only in this browser
            </div>
          )}
          {demo || !user ? (
            <Link href="/login" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-400 hover:bg-slate-900">
              <LogIn className="h-4 w-4" />
              Sign in
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-slate-400 hover:bg-slate-900 hover:text-slate-100"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          )}
          {signOutError && <p role="alert" className="px-3 text-xs text-red-300">{signOutError}</p>}
        </div>
      </aside>
      <main className="lg:pl-64">{children}</main>
    </div>
  );
}

