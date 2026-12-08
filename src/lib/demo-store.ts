import { DemoWord, DEMO_WORDS } from "./demo-data";
import { updateLearning, RecallResult } from "./learning-engine";

const KEY = "lexora-demo-v1";

export interface DemoState {
  words: DemoWord[];
  events: Array<{ wordId: string; correct: boolean; timestamp: string; responseTimeMs?: number }>;
}

export function loadDemoState(): DemoState {
  if (typeof window === "undefined") return cloneInitial();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as DemoState;
  } catch {
    // Fall back to the isolated default dataset.
  }
  return cloneInitial();
}

export function saveDemoState(state: DemoState) {
  if (typeof window !== "undefined") localStorage.setItem(KEY, JSON.stringify(state));
}

export function resetDemoState(): DemoState {
  const state = cloneInitial();
  saveDemoState(state);
  return state;
}

export function recordDemoAnswer(state: DemoState, wordId: string, result: RecallResult) {
  const next = {
    ...state,
    events: [
      ...state.events,
      {
        wordId,
        correct: result.correct,
        timestamp: new Date().toISOString(),
        responseTimeMs: result.responseTimeMs,
      },
    ],
  };
  next.words = state.words.map((word) =>
    word.id === wordId
      ? { ...word, learning: updateLearning(word.learning, result) }
      : word
  );
  saveDemoState(next);
  return next;
}

export function cloneInitial(): DemoState {
  const words: DemoWord[] = JSON.parse(JSON.stringify(DEMO_WORDS));
  const now = Date.now();
  const events = words.reduce<DemoState["events"]>((history, word, index) => {
    const totalAttempts = word.learning?.totalAttempts ?? 0;
    const correctAttempts = word.learning?.correctAttempts ?? 0;
    for (let attempt = 0; attempt < totalAttempts; attempt += 1) {
      const ageMs = ((index + attempt * 2) % 7) * 24 * 60 * 60 * 1000;
      history.push({
        wordId: word.id,
        correct: attempt < correctAttempts,
        timestamp: new Date(now - ageMs).toISOString(),
        responseTimeMs: 2500 + ((index * 97 + attempt * 311) % 5000),
      });
    }
    return history;
  }, []);

  return {
    words,
    events,
  };
}

