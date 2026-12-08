"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpDown, BookOpen, Plus, Search, Trash2 } from "lucide-react";
import AppShell from "@/components/AppShell";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { collection, deleteDoc, doc, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { classifyWord, LearningWord } from "@/lib/learning-engine";

export default function VocabularyLibraryPage() {
  const { user } = useAuth();
  const [words, setWords] = useState<LearningWord[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    const wordsQuery = query(
      collection(db, "gre_words"),
      where("userId", "==", user.uid)
    );
    const unsubscribe = onSnapshot(
      wordsQuery,
      (snapshot) => {
        setWords(snapshot.docs.map((item) => {
          const data = item.data();
          return {
            id: item.id,
            word: typeof data.word === "string" ? data.word : "",
            definition: typeof data.definition === "string" ? data.definition : "",
            learning: data.learning,
          };
        }));
        setError("");
        setLoading(false);
      },
      (loadError) => {
        console.error("Could not sync vocabulary library:", loadError);
        setError("Could not load your vocabulary from the account database.");
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  const visibleWords = useMemo(() => {
    const term = search.trim().toLowerCase();
    return words
      .filter((item) =>
        item.word.toLowerCase().includes(term) ||
        item.definition.toLowerCase().includes(term)
      )
      .sort((a, b) => a.word.localeCompare(b.word));
  }, [search, words]);

  const deleteWord = async (id: string, word: string) => {
    if (!window.confirm(`Delete "${word}" from your vocabulary?`)) return;
    setDeletingId(id);
    setError("");
    try {
      await deleteDoc(doc(db, "gre_words", id));
    } catch (deleteError) {
      console.error("Could not delete vocabulary word:", deleteError);
      setError(`Could not delete "${word}". Please try again.`);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="mx-auto max-w-7xl px-5 py-8 md:px-8">
          <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm text-blue-400">Synced with your account</p>
              <h1 className="mt-1 text-3xl font-semibold">Vocabulary library</h1>
              <p className="mt-2 text-sm text-slate-500">
                {loading ? "Loading your words..." : `${words.length} words in your library`}
              </p>
            </div>
            <div className="flex gap-2">
              <Link href="/upload">
                <Button variant="outline" className="border-slate-700 text-slate-200 hover:bg-slate-900">
                  Import JSON
                </Button>
              </Link>
              <Link href="/add">
                <Button className="bg-blue-600 hover:bg-blue-500">
                  <Plus className="h-4 w-4" /> Add word
                </Button>
              </Link>
            </div>
          </header>

          <div className="relative mt-7 max-w-xl">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search words and definitions"
              aria-label="Search vocabulary"
              className="h-11 w-full rounded-lg border border-slate-800 bg-slate-900/50 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
            />
          </div>

          {error && <p role="alert" className="mt-5 rounded-lg border border-red-900 bg-red-950/30 p-4 text-sm text-red-300">{error}</p>}

          {loading ? (
            <div className="mt-6 rounded-xl border border-slate-800 p-10 text-center text-slate-500">Syncing vocabulary…</div>
          ) : visibleWords.length === 0 ? (
            <div className="mt-6 rounded-xl border border-slate-800 p-10 text-center">
              <BookOpen className="mx-auto h-8 w-8 text-slate-600" />
              <h2 className="mt-4 font-medium">{search ? "No matching words" : "Your library is empty"}</h2>
              <p className="mt-2 text-sm text-slate-500">
                {search ? "Try a different search." : "Add a word or import vocabulary to see it here."}
              </p>
              {!search && (
                <Link href="/add" className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm hover:bg-blue-500">
                  <Plus className="h-4 w-4" /> Add your first word
                </Link>
              )}
            </div>
          ) : (
            <section className="mt-6 overflow-hidden rounded-xl border border-slate-800">
              <div className="hidden grid-cols-[1fr_2fr_150px_48px] gap-4 border-b border-slate-800 bg-slate-900/60 px-5 py-3 text-xs font-medium uppercase tracking-wide text-slate-500 sm:grid">
                <span className="flex items-center gap-2"><ArrowUpDown className="h-3 w-3" /> Word</span>
                <span>Definition</span>
                <span>Learning status</span>
                <span />
              </div>
              {visibleWords.map((item) => (
                <article key={item.id} className="grid gap-3 border-b border-slate-800 px-5 py-4 last:border-b-0 sm:grid-cols-[1fr_2fr_150px_48px] sm:items-center sm:gap-4">
                  <h2 className="font-medium">{item.word}</h2>
                  <p className="text-sm leading-6 text-slate-400">{item.definition}</p>
                  <span className="w-fit rounded-full border border-slate-700 px-2.5 py-1 text-xs capitalize text-slate-400">
                    {classifyWord(item.learning).replace("_", " ")}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${item.word}`}
                    disabled={deletingId === item.id}
                    onClick={() => deleteWord(item.id, item.word)}
                    className="text-slate-500 hover:text-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </article>
              ))}
            </section>
          )}
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
