export type LearningStatus =
  | "new"
  | "learning"
  | "reviewing"
  | "mastered"
  | "needs_attention";

export interface LearningMetadata {
  masteryScore: number;
  totalAttempts: number;
  correctAttempts: number;
  incorrectAttempts: number;
  consecutiveCorrect: number;
  responseTimeMs: number;
  easeFactor: number;
  reviewIntervalDays: number;
  lastReviewedAt?: string;
  nextReviewAt?: string;
  status: LearningStatus;
}

export interface LearningWord {
  id: string;
  word: string;
  definition: string;
  learning?: Partial<LearningMetadata>;
  learningHistory?: LearningHistoryEvent[];
}

export interface LearningHistoryEvent {
  correct: boolean;
  timestamp: string;
  responseTimeMs: number;
}

export interface RecallResult {
  correct: boolean;
  responseTimeMs: number;
  difficulty?: "again" | "hard" | "good" | "easy";
}

export const DEFAULT_LEARNING: LearningMetadata = {
  masteryScore: 0,
  totalAttempts: 0,
  correctAttempts: 0,
  incorrectAttempts: 0,
  consecutiveCorrect: 0,
  responseTimeMs: 0,
  easeFactor: 2.5,
  reviewIntervalDays: 0,
  status: "new",
};

export function normalizeLearning(input?: Partial<LearningMetadata>): LearningMetadata {
  return {
    ...DEFAULT_LEARNING,
    ...input,
    masteryScore: Math.max(0, Math.min(100, input?.masteryScore ?? 0)),
    easeFactor: Math.max(1.3, input?.easeFactor ?? 2.5),
  };
}

export function updateLearning(
  metadata: Partial<LearningMetadata> | undefined,
  result: RecallResult,
  now = new Date()
): LearningMetadata {
  const current = normalizeLearning(metadata);
  const totalAttempts = current.totalAttempts + 1;
  const correctAttempts = current.correctAttempts + (result.correct ? 1 : 0);
  const incorrectAttempts = current.incorrectAttempts + (result.correct ? 0 : 1);
  const consecutiveCorrect = result.correct ? current.consecutiveCorrect + 1 : 0;

  let easeFactor = current.easeFactor;
  if (result.correct) {
    easeFactor += result.difficulty === "easy" ? 0.15 : result.difficulty === "hard" ? -0.05 : 0.05;
  } else {
    easeFactor -= 0.2;
  }
  easeFactor = Math.max(1.3, easeFactor);

  let interval = 0;
  if (result.correct) {
    if (consecutiveCorrect === 1) interval = 1;
    else if (consecutiveCorrect === 2) interval = 3;
    else interval = Math.max(1, Math.round(current.reviewIntervalDays * easeFactor));
  } else {
    interval = 0;
  }

  const masteryDelta = result.correct
    ? Math.max(4, 12 - current.consecutiveCorrect * 0.5)
    : -18;
  const masteryScore = Math.max(0, Math.min(100, current.masteryScore + masteryDelta));

  let status: LearningStatus;
  if (!result.correct && (incorrectAttempts >= 2 || masteryScore < 35)) status = "needs_attention";
  else if (masteryScore >= 80 && consecutiveCorrect >= 3) status = "mastered";
  else if (totalAttempts === 0) status = "new";
  else if (totalAttempts > 0 && consecutiveCorrect > 0) status = "reviewing";
  else status = "learning";

  const next = new Date(now);
  next.setUTCDate(next.getUTCDate() + interval);

  return {
    masteryScore: Math.round(masteryScore),
    totalAttempts,
    correctAttempts,
    incorrectAttempts,
    consecutiveCorrect,
    responseTimeMs: Math.round(
      (current.responseTimeMs * (totalAttempts - 1) + result.responseTimeMs) / totalAttempts
    ),
    easeFactor: Number(easeFactor.toFixed(2)),
    reviewIntervalDays: interval,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: next.toISOString(),
    status,
  };
}

export function classifyWord(metadata?: Partial<LearningMetadata>): LearningStatus {
  const value = normalizeLearning(metadata);
  if (value.status !== "new") return value.status;
  if (value.totalAttempts === 0) return "new";
  if (value.masteryScore >= 80 && value.consecutiveCorrect >= 3) return "mastered";
  if (value.incorrectAttempts > value.correctAttempts) return "needs_attention";
  return "learning";
}

export function buildStudyQueue<T extends LearningWord>(
  words: T[],
  limit = 20,
  now = new Date()
): T[] {
  const overdue = words
    .map((word, index) => {
      const learning = normalizeLearning(word.learning);
      const next = learning.nextReviewAt ? new Date(learning.nextReviewAt).getTime() : 0;
      const overdueMs = next ? now.getTime() - next : now.getTime();
      const missedPenalty = learning.incorrectAttempts * 1000;
      const priority =
        learning.status === "needs_attention" ? 1_000_000 :
        next && overdueMs > 0 ? 500_000 + overdueMs : missedPenalty - index * 0.01;
      return { word, priority };
    })
    .sort((a, b) => b.priority - a.priority);

  const result: T[] = [];
  let lastWasNew = false;
  for (const item of overdue) {
    if (result.length >= limit) break;
    const learning = normalizeLearning(item.word.learning);
    const isNew = learning.totalAttempts === 0;
    if (isNew && lastWasNew && result.length < limit - 1) continue;
    result.push(item.word);
    lastWasNew = isNew;
  }
  return result;
}

