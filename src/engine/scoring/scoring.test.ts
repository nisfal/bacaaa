import { describe, expect, it } from "vitest";
import {
  SEED_ASSESSMENTS,
  SEED_QUESTIONS,
  SEED_SECTIONS,
} from "@/db/seed/data";
import type { AnswerResponse } from "@/engine/schemas";
import {
  evaluateAssessmentAttempt,
  listRegisteredStrategies,
} from "./registry";

describe("Pluggable Scoring Engine", () => {
  it("registers all 4 domain strategies", () => {
    const strategies = listRegisteredStrategies();
    expect(strategies).toEqual(
      expect.arrayContaining([
        "weighted_category",
        "dimension_matrix",
        "speed_accuracy",
        "rubric_developmental",
      ])
    );
  });

  describe("1. weighted_category (CPNS / CAT)", () => {
    const assessment = SEED_ASSESSMENTS.find((a) => a.id === "asm_cpns_skd_2026")!;
    const sections = SEED_SECTIONS.filter((s) => s.assessmentId === assessment.id);
    const questions = SEED_QUESTIONS.filter((q) => q.assessmentId === assessment.id);

    it("passes when every sub-test meets or exceeds passing grade (exact boundary)", () => {
      const answers: Record<string, AnswerResponse> = {
        // TWK: 3 right (15/15 exact boundary), 1 wrong
        q_twk_001: { type: "single_choice", optionId: "c" },
        q_twk_002: { type: "single_choice", optionId: "b" },
        q_twk_003: { type: "single_choice", optionId: "b" },
        q_twk_004: { type: "single_choice", optionId: "a" },
        // TIU: 3 right (15/15 exact boundary), 1 empty
        q_tiu_001: { type: "single_choice", optionId: "c" },
        q_tiu_002: { type: "single_choice", optionId: "b" },
        q_tiu_003: { type: "single_choice", optionId: "c" },
        // TKP: weights 5 + 5 + 4 + 3 = 17 >= 14
        q_tkp_001: { type: "weighted_choice", optionId: "a" },
        q_tkp_002: { type: "weighted_choice", optionId: "b" },
        q_tkp_003: { type: "weighted_choice", optionId: "d" },
        q_tkp_004: { type: "weighted_choice", optionId: "a" },
      };

      const result = evaluateAssessmentAttempt({
        strategy: "weighted_category",
        sections,
        questions,
        answers,
        config: assessment.scoringConfig,
      });

      expect(result.passed).toBe(true);
      expect(result.totalScore).toBe(47);
      expect(result.breakdown.strategy).toBe("weighted_category");
      if (result.breakdown.strategy === "weighted_category") {
        expect(result.breakdown.sections.find((s) => s.code === "TWK")?.score).toBe(15);
        expect(result.breakdown.sections.find((s) => s.code === "TIU")?.unanswered).toBe(1);
        expect(result.breakdown.sections.find((s) => s.code === "TKP")?.score).toBe(17);
      }
    });

    it("fails when total score is high but one section fails passing grade", () => {
      const answers: Record<string, AnswerResponse> = {
        // TWK: only 2 right -> 10 < 15 (FAIL)
        q_twk_001: { type: "single_choice", optionId: "c" },
        q_twk_002: { type: "single_choice", optionId: "b" },
        // TIU: all 4 right -> 20
        q_tiu_001: { type: "single_choice", optionId: "c" },
        q_tiu_002: { type: "single_choice", optionId: "b" },
        q_tiu_003: { type: "single_choice", optionId: "c" },
        q_tiu_004: { type: "single_choice", optionId: "b" },
        // TKP: all 5s -> 20 (total 50 >= 44, but TWK failed!)
        q_tkp_001: { type: "weighted_choice", optionId: "a" },
        q_tkp_002: { type: "weighted_choice", optionId: "b" },
        q_tkp_003: { type: "weighted_choice", optionId: "b" },
        q_tkp_004: { type: "weighted_choice", optionId: "b" },
      };

      const result = evaluateAssessmentAttempt({
        strategy: "weighted_category",
        sections,
        questions,
        answers,
        config: assessment.scoringConfig,
      });

      expect(result.totalScore).toBe(50);
      expect(result.passed).toBe(false);
    });
  });

  describe("2. dimension_matrix (Psychology DISC)", () => {
    const assessment = SEED_ASSESSMENTS.find((a) => a.id === "asm_disc_v1")!;
    const sections = SEED_SECTIONS.filter((s) => s.assessmentId === assessment.id);
    const questions = SEED_QUESTIONS.filter((q) => q.assessmentId === assessment.id);

    it("maps forced-choice MOST/LEAST responses into normalized dimensions & narrative profile", () => {
      const answers: Record<string, AnswerResponse> = {};
      for (const q of questions) {
        answers[q.id] = {
          type: "forced_choice",
          mostOptionId: "d", // Conscientiousness (+2 each -> +16)
          leastOptionId: "b", // Influence (-1 each -> -8)
        };
      }

      const result = evaluateAssessmentAttempt({
        strategy: "dimension_matrix",
        sections,
        questions,
        answers,
        config: assessment.scoringConfig,
      });

      expect(result.totalScore).toBeNull();
      expect(result.passed).toBeNull();
      expect(result.breakdown.strategy).toBe("dimension_matrix");
      if (result.breakdown.strategy === "dimension_matrix") {
        expect(result.breakdown.primaryProfile).toBe("C");
        expect(result.breakdown.dimensions.C?.normalized).toBe(100);
        expect(result.breakdown.dimensions.I?.normalized).toBe(0);
      }
      expect(result.narrativeProfile.headline).toContain("Analytical Architect");
    });
  });

  describe("3. speed_accuracy (Kraepelin)", () => {
    const assessment = SEED_ASSESSMENTS.find((a) => a.id === "asm_kraepelin_v1")!;
    const sections = SEED_SECTIONS.filter((s) => s.assessmentId === assessment.id);
    const questions = SEED_QUESTIONS.filter((q) => q.assessmentId === assessment.id);

    it("computes speed, accuracy, stability, and endurance trend across columns", () => {
      const answers: Record<string, AnswerResponse> = {};
      questions.forEach((q, idx) => {
        if (q.answerKey.type === "speed_column") {
          // Simulate improving endurance: 4 correct in early columns, 8 correct in later columns
          const count = idx < 2 ? 4 : 8;
          answers[q.id] = {
            type: "speed_grid",
            columnIndex: idx + 1,
            entries: q.answerKey.expectedSums.slice(0, count),
            durationMs: 25000,
          };
        }
      });

      const result = evaluateAssessmentAttempt({
        strategy: "speed_accuracy",
        sections,
        questions,
        answers,
        config: assessment.scoringConfig,
      });

      expect(result.breakdown.strategy).toBe("speed_accuracy");
      if (result.breakdown.strategy === "speed_accuracy") {
        expect(result.breakdown.accuracyPercentage).toBe(100);
        expect(result.breakdown.enduranceTrend).toBe("meningkat");
        expect(result.breakdown.totalCorrect).toBe(32);
      }
    });
  });

  describe("4. rubric_developmental (Kids Calistung)", () => {
    const assessment = SEED_ASSESSMENTS.find((a) => a.id === "asm_kids_calistung_v1")!;
    const sections = SEED_SECTIONS.filter((s) => s.assessmentId === assessment.id);
    const questions = SEED_QUESTIONS.filter((q) => q.assessmentId === assessment.id);

    it("scores audio-visual choices and partial drag-drop pairs into developmental bands", () => {
      const answers: Record<string, AnswerResponse> = {
        q_kids_lit_01: { type: "audio_visual_choice", optionId: "a" },
        q_kids_lit_02: { type: "audio_visual_choice", optionId: "b" },
        q_kids_num_01: { type: "audio_visual_choice", optionId: "b" },
        q_kids_num_02: { type: "audio_visual_choice", optionId: "a" }, // wrong
        q_kids_mot_01: {
          type: "drag_drop",
          pairs: [
            { itemId: "item_apel", targetId: "target_a" },
            { itemId: "item_bola", targetId: "target_b" },
            { itemId: "item_cangkir", targetId: "target_c" },
          ],
        },
        q_kids_mot_02: {
          type: "drag_drop",
          pairs: [{ itemId: "item_segitiga", targetId: "target_3" }], // 1 of 2 matched
        },
      };

      const result = evaluateAssessmentAttempt({
        strategy: "rubric_developmental",
        sections,
        questions,
        answers,
        config: assessment.scoringConfig,
      });

      expect(result.breakdown.strategy).toBe("rubric_developmental");
      if (result.breakdown.strategy === "rubric_developmental") {
        expect(result.breakdown.starsEarned).toBeGreaterThanOrEqual(4);
        const lit = result.breakdown.domains.find((d) => d.domain === "literasi_awal");
        const num = result.breakdown.domains.find((d) => d.domain === "numerasi_awal");
        expect(lit?.ratio).toBe(1);
        expect(num?.ratio).toBe(0.5);
        expect(result.narrativeProfile.recommendations.length).toBeGreaterThan(0);
      }
    });
  });
});
