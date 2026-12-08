import { describe, expect, it } from "vitest";
import { buildStudyQueue, normalizeLearning, updateLearning } from "../src/lib/learning-engine";

describe("learning engine", () => {
  it("creates safe defaults for legacy words", () => {
    expect(normalizeLearning()).toMatchObject({
      totalAttempts: 0,
      easeFactor: 2.5,
      status: "new",
    });
  });

  it("schedules success earlier after the first review and later after repetition", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    const first = updateLearning(undefined, { correct: true, responseTimeMs: 1200 }, now);
    expect(first.reviewIntervalDays).toBe(1);
    const second = updateLearning(first, { correct: true, responseTimeMs: 1000 }, now);
    expect(second.reviewIntervalDays).toBe(3);
  });

  it("reschedules incorrect recall immediately", () => {
    const result = updateLearning(
      { masteryScore: 60, totalAttempts: 3, correctAttempts: 2, incorrectAttempts: 1, consecutiveCorrect: 2 },
      { correct: false, responseTimeMs: 3000 }
    );
    expect(result.reviewIntervalDays).toBe(0);
    expect(result.status).toBe("needs_attention");
  });

  it("prioritizes needs-attention words", () => {
    const queue = buildStudyQueue([
      { id: "new", word: "Abate", definition: "", learning: { totalAttempts: 0 } },
      { id: "weak", word: "Aberrant", definition: "", learning: { status: "needs_attention", incorrectAttempts: 4, masteryScore: 20 } },
    ], 2);
    expect(queue[0].id).toBe("weak");
  });
});
