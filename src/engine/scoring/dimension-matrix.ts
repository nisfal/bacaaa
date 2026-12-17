import type {
  DimensionMatrixScoringConfig,
  ScoringEvaluationOutput,
} from "@/engine/schemas";
import type { ScoringContext, ScoringEvaluator } from "./types";

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export const dimensionMatrixEvaluator: ScoringEvaluator<DimensionMatrixScoringConfig> = {
  strategy: "dimension_matrix",
  version: "1.0.0",

  evaluate(ctx: ScoringContext<DimensionMatrixScoringConfig>): ScoringEvaluationOutput {
    const rawTotals: Record<string, number> = {};
    for (const dim of ctx.config.dimensions) {
      rawTotals[dim] = 0;
    }

    let answeredCount = 0;

    for (const q of ctx.questions) {
      const answer = ctx.answers[q.id];
      if (!answer) continue;

      if (
        q.answerKey.type === "dimension_weights" &&
        answer.type === "forced_choice"
      ) {
        answeredCount += 1;
        const mostMap = q.answerKey.mostWeights[answer.mostOptionId] ?? {};
        for (const [dim, weight] of Object.entries(mostMap)) {
          rawTotals[dim] = (rawTotals[dim] ?? 0) + weight;
        }
        const leastMap = q.answerKey.leastWeights[answer.leastOptionId] ?? {};
        for (const [dim, weight] of Object.entries(leastMap)) {
          rawTotals[dim] = (rawTotals[dim] ?? 0) + weight;
        }
      } else if (
        q.answerKey.type === "likert_dimension" &&
        answer.type === "likert_scale"
      ) {
        answeredCount += 1;
        const centered = (answer.value - 3) * q.answerKey.direction;
        rawTotals[q.answerKey.dimension] =
          (rawTotals[q.answerKey.dimension] ?? 0) + centered;
      }
    }

    const span = Math.max(1, ctx.config.maxRawScore - ctx.config.minRawScore);
    const dimensionsOutput: Record<
      string,
      { label: string; raw: number; normalized: number }
    > = {};

    for (const dim of ctx.config.dimensions) {
      const raw = rawTotals[dim] ?? 0;
      const ratio = (raw - ctx.config.minRawScore) / span;
      const normalized = Math.round(clamp(ratio * 100, 0, 100));
      dimensionsOutput[dim] = {
        label: ctx.config.dimensionLabels[dim] ?? dim,
        raw,
        normalized,
      };
    }

    // Deterministic ranking: highest raw score, tie-break by original dimension order
    const ranked = [...ctx.config.dimensions].sort((a, b) => {
      const diff = (rawTotals[b] ?? 0) - (rawTotals[a] ?? 0);
      if (diff !== 0) return diff;
      return ctx.config.dimensions.indexOf(a) - ctx.config.dimensions.indexOf(b);
    });

    const primaryDim = ranked[0] ?? ctx.config.dimensions[0] ?? "D";
    const secondaryDim = ranked[1] ?? ctx.config.dimensions[1] ?? primaryDim;
    const comboCode = `${primaryDim}${secondaryDim}`;

    const profileTemplate =
      ctx.config.profiles[comboCode] ??
      ctx.config.profiles[primaryDim] ??
      Object.values(ctx.config.profiles)[0] ?? {
        code: primaryDim,
        label: `Profil Dominan ${primaryDim}`,
        teaser: `Kecenderungan perilaku utama Anda berada pada dimensi ${primaryDim}.`,
        summary: `Hasil pemetaan menunjukkan dimensi ${primaryDim} sebagai penggerak utama yang didukung dimensi ${secondaryDim}.`,
        strengths: [`Dominan pada dimensi ${ctx.config.dimensionLabels[primaryDim] ?? primaryDim}`],
        growthAreas: [
          "Lakukan refleksi kolaborasi lintas gaya kerja untuk menyeimbangkan efektivitas tim.",
        ],
        recommendedRoles: [],
      };

    return {
      totalScore: null,
      passed: null,
      engineVersion: this.version,
      breakdown: {
        strategy: "dimension_matrix",
        dimensions: dimensionsOutput,
        primaryProfile: profileTemplate.code,
        secondaryDimension: secondaryDim,
        profileLabel: profileTemplate.label,
        answeredCount,
        totalQuestions: ctx.questions.length,
      },
      narrativeProfile: {
        headline: `${profileTemplate.code}: ${profileTemplate.label}`,
        teaser: profileTemplate.teaser,
        fullSummary: profileTemplate.summary,
        strengths: profileTemplate.strengths,
        recommendations: profileTemplate.growthAreas,
        recommendedRoles: profileTemplate.recommendedRoles,
      },
    };
  },
};
