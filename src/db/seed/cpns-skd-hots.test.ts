import { describe, expect, it } from "vitest";
import cpnsBank from "./cpns-skd-hots.json";
import {
  AnswerKeySchema,
  InteractionTypeSchema,
  QuestionPayloadSchema,
} from "@/engine/schemas";
import { evaluateAssessmentAttempt } from "@/engine/scoring/registry";
import { SEED_ASSESSMENTS, SEED_QUESTIONS, SEED_SECTIONS } from "./data";

describe("cpns-skd-designer Psychometric & Anti-Bias Audit", () => {
  const items = cpnsBank.questions;

  it("contains 30 HOTS questions evenly split across TWK (10), TIU (10), and TKP (10)", () => {
    expect(items).toHaveLength(30);
    expect(items.filter((q) => q.sectionCode === "TWK")).toHaveLength(10);
    expect(items.filter((q) => q.sectionCode === "TIU")).toHaveLength(10);
    expect(items.filter((q) => q.sectionCode === "TKP")).toHaveLength(10);
  });

  it("enforces Zod schemas, 5 options a-e, lowercase kebab-case tags, and zero answer leaks", () => {
    const kebabRegex = /^[a-z0-9]+(-[a-z0-9]+)*$/;
    const leakRegex = /\b(kunci|skor\s*[1-5]|poin\s*[1-5]|jawaban\s*benar)\b/i;

    for (const q of items) {
      expect(() => InteractionTypeSchema.parse(q.interactionType)).not.toThrow();
      expect(() => QuestionPayloadSchema.parse(q.payload)).not.toThrow();
      expect(() => AnswerKeySchema.parse(q.answerKey)).not.toThrow();

      // Exact 5 options a, b, c, d, e
      const optionIds = q.payload.options.map((o) => o.id);
      expect(optionIds).toEqual(["a", "b", "c", "d", "e"]);

      // Zero answer key / score hints inside prompt or option text
      expect(leakRegex.test(q.payload.prompt)).toBe(false);
      for (const opt of q.payload.options) {
        expect(leakRegex.test(opt.text)).toBe(false);
      }

      // Tags strictly lowercase kebab-case
      expect(q.metadata.tags.length).toBeGreaterThanOrEqual(3);
      for (const tag of q.metadata.tags) {
        expect(kebabRegex.test(tag)).toBe(true);
      }
    }
  });

  it("enforces unique bijective {1, 2, 3, 4, 5} weights on every TKP question", () => {
    const tkpQuestions = items.filter((q) => q.sectionCode === "TKP");
    for (const q of tkpQuestions) {
      expect(q.interactionType).toBe("weighted_choice");
      expect(q.answerKey.type).toBe("weighted_options");
      if (q.answerKey.type === "weighted_options") {
        const weights = q.answerKey.weights as Record<string, number>;
        const keys = Object.keys(weights).sort();
        const values = Object.values(weights).sort((a, b) => a - b);
        expect(keys).toEqual(["a", "b", "c", "d", "e"]);
        expect(values).toEqual([1, 2, 3, 4, 5]);
      }
    }
  });

  it("distributes correct answers / score-5 evenly across a, b, c, d, e (anti-position bias)", () => {
    for (const section of ["TWK", "TIU", "TKP"] as const) {
      const counts: Record<string, number> = { a: 0, b: 0, c: 0, d: 0, e: 0 };
      for (const q of items.filter((i) => i.sectionCode === section)) {
        if (q.answerKey.type === "exact_option" && q.answerKey.correctOptionId) {
          counts[q.answerKey.correctOptionId] =
            (counts[q.answerKey.correctOptionId] ?? 0) + 1;
        } else if (q.answerKey.type === "weighted_options" && q.answerKey.weights) {
          const bestEntry = Object.entries(
            q.answerKey.weights as Record<string, number>
          ).find(([, w]) => w === 5);
          expect(bestEntry).toBeDefined();
          counts[bestEntry![0]] = (counts[bestEntry![0]] ?? 0) + 1;
        }
      }
      // Exact uniform 2-2-2-2-2 distribution across 10 questions per sub-test
      expect(counts).toEqual({ a: 2, b: 2, c: 2, d: 2, e: 2 });
    }
  });

  it("keeps option text lengths balanced so winning option cannot be guessed by length", () => {
    for (const q of items) {
      const lengths = q.payload.options.map((o) => o.text.length);
      const meanLength =
        lengths.reduce((sum, len) => sum + len, 0) / lengths.length;

      let winningOptionId = "a";
      if (q.answerKey.type === "exact_option" && q.answerKey.correctOptionId) {
        winningOptionId = q.answerKey.correctOptionId;
      } else if (q.answerKey.type === "weighted_options" && q.answerKey.weights) {
        winningOptionId = Object.entries(
          q.answerKey.weights as Record<string, number>
        ).find(([, w]) => w === 5)![0];
      }

      const winningOpt = q.payload.options.find((o) => o.id === winningOptionId)!;
      // Winning option must never exceed 1.25x average option length
      expect(winningOpt.text.length).toBeLessThanOrEqual(
        Math.ceil(meanLength * 1.25)
      );
    }
  });

  it("scores a perfect 150/150 attempt accurately through the weighted_category engine", () => {
    const assessment = SEED_ASSESSMENTS.find(
      (a) => a.id === "asm_cpns_skd_hots_2026"
    )!;
    const sections = SEED_SECTIONS.filter(
      (s) => s.assessmentId === assessment.id
    );
    const questions = SEED_QUESTIONS.filter(
      (q) => q.assessmentId === assessment.id
    );

    const perfectAnswers = Object.fromEntries(
      questions.map((q) => {
        if (q.answerKey.type === "exact_option") {
          return [
            q.id,
            { type: "single_choice" as const, optionId: q.answerKey.correctOptionId },
          ];
        }
        const topOpt =
          q.answerKey.type === "weighted_options"
            ? Object.entries(q.answerKey.weights).find(([, w]) => w === 5)![0]
            : "a";
        return [q.id, { type: "weighted_choice" as const, optionId: topOpt }];
      })
    );

    const evaluated = evaluateAssessmentAttempt({
      strategy: "weighted_category",
      sections,
      questions,
      answers: perfectAnswers,
      config: assessment.scoringConfig,
    });

    expect(evaluated.totalScore).toBe(150);
    expect(evaluated.passed).toBe(true);
  });
});
