import { classifyWord, LearningHistoryEvent, LearningWord, normalizeLearning } from "./learning-engine";

export interface AnalyticsWord extends LearningWord {
  learningHistory?: LearningHistoryEvent[];
}

export interface DailyActivity {
  date: string;
  attempts: number;
  correct: number;
}

export function calculateLearningAnalytics(words: AnalyticsWord[], now = new Date()) {
  const history = words.flatMap((word) =>
    (word.learningHistory ?? []).map((event) => ({ ...event, word: word.word }))
  );
  const attempts = words.reduce(
    (total, word) => total + normalizeLearning(word.learning).totalAttempts,
    0
  );
  const correct = words.reduce(
    (total, word) => total + normalizeLearning(word.learning).correctAttempts,
    0
  );
  const responseTimeTotal = words.reduce((total, word) => {
    const learning = normalizeLearning(word.learning);
    return total + learning.responseTimeMs * learning.totalAttempts;
  }, 0);

  const dailyActivity: DailyActivity[] = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() - (6 - index));
    const dateKey = date.toISOString().slice(0, 10);
    const events = history.filter(
      (event) => event.timestamp.slice(0, 10) === dateKey
    );
    return {
      date: dateKey,
      attempts: events.length,
      correct: events.filter((event) => event.correct).length,
    };
  });

  const missedCounts = new Map<string, number>();
  for (const word of words) {
    const missedInHistory = (word.learningHistory ?? []).filter((event) => !event.correct).length;
    const misses = Math.max(missedInHistory, normalizeLearning(word.learning).incorrectAttempts);
    if (misses > 0) missedCounts.set(word.word, misses);
  }

  const distribution = {
    new: 0,
    learning: 0,
    reviewing: 0,
    mastered: 0,
    needs_attention: 0,
  };
  let due = 0;
  for (const word of words) {
    const learning = normalizeLearning(word.learning);
    distribution[classifyWord(word.learning)] += 1;
    if (
      learning.totalAttempts === 0 ||
      !learning.nextReviewAt ||
      new Date(learning.nextReviewAt).getTime() <= now.getTime()
    ) {
      due += 1;
    }
  }

  return {
    totalWords: words.length,
    attempts,
    correct,
    accuracy: attempts === 0 ? 0 : Math.round((correct / attempts) * 100),
    averageResponseTimeMs: attempts === 0 ? 0 : Math.round(responseTimeTotal / attempts),
    due,
    distribution,
    dailyActivity,
    frequentlyMissed: Array.from(missedCounts.entries())
      .map(([word, incorrectAttempts]) => ({ word, incorrectAttempts }))
      .sort((a, b) => b.incorrectAttempts - a.incorrectAttempts)
      .slice(0, 5),
  };
}
