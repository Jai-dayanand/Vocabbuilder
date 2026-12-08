import { describe, expect, it } from "vitest";
import { calculateLearningAnalytics } from "../src/lib/learning-analytics";

describe("learning analytics", () => {
  it("calculates accuracy, review workload, and missed words from stored history", () => {
    const now = new Date("2026-12-08T12:00:00.000Z");
    const result = calculateLearningAnalytics([
      {
        id: "one",
        word: "Abate",
        definition: "lessen",
        learning: {
          totalAttempts: 2,
          correctAttempts: 1,
          incorrectAttempts: 1,
          responseTimeMs: 2000,
          nextReviewAt: "2026-12-07T12:00:00.000Z",
          status: "needs_attention",
        },
        learningHistory: [
          { correct: false, timestamp: "2026-12-08T10:00:00.000Z", responseTimeMs: 3000 },
          { correct: true, timestamp: "2026-12-08T10:01:00.000Z", responseTimeMs: 1000 },
        ],
      },
      {
        id: "two",
        word: "Lucid",
        definition: "clear",
        learning: { totalAttempts: 0 },
      },
    ], now);

    expect(result.accuracy).toBe(50);
    expect(result.due).toBe(2);
    expect(result.frequentlyMissed[0]).toEqual({ word: "Abate", incorrectAttempts: 1 });
    expect(result.dailyActivity[6]).toMatchObject({ attempts: 2, correct: 1 });
  });

  it("does not claim accuracy where no recall attempts exist", () => {
    expect(calculateLearningAnalytics([]).accuracy).toBe(0);
  });
});
