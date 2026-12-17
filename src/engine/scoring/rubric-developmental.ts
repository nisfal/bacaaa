import type {
  RubricDevelopmentalScoringConfig,
  ScoringEvaluationOutput,
} from "@/engine/schemas";
import type { ScoringContext, ScoringEvaluator } from "./types";

function pickBand(
  ratio: number,
  bands: RubricDevelopmentalScoringConfig["bands"]
) {
  const sorted = [...bands].sort((a, b) => a.minRatio - b.minRatio);
  for (const band of sorted) {
    if (ratio >= band.minRatio && ratio <= band.maxRatio) {
      return band;
    }
  }
  return sorted[sorted.length - 1] ?? {
    code: "mulai_berkembang",
    label: "Mulai Berkembang",
    minRatio: 0,
    maxRatio: 1,
    description: "Anak menunjukkan perkembangan belajar yang positif.",
  };
}

export const rubricDevelopmentalEvaluator: ScoringEvaluator<RubricDevelopmentalScoringConfig> = {
  strategy: "rubric_developmental",
  version: "1.0.0",

  evaluate(
    ctx: ScoringContext<RubricDevelopmentalScoringConfig>
  ): ScoringEvaluationOutput {
    const domainAccum = new Map<
      string,
      { earnedPoints: number; maxPoints: number }
    >();

    for (const domainKey of Object.keys(ctx.config.domains)) {
      domainAccum.set(domainKey, { earnedPoints: 0, maxPoints: 0 });
    }

    let answeredCount = 0;

    for (const q of ctx.questions) {
      if (q.answerKey.type !== "developmental_rubric") continue;
      const key = q.answerKey;
      const bucket = domainAccum.get(key.domain) ?? {
        earnedPoints: 0,
        maxPoints: 0,
      };
      bucket.maxPoints += key.maxPoints;

      const answer = ctx.answers[q.id];
      if (answer) {
        answeredCount += 1;
        if (
          (answer.type === "audio_visual_choice" ||
            answer.type === "single_choice") &&
          key.correctOptionId
        ) {
          if (answer.optionId === key.correctOptionId) {
            bucket.earnedPoints += key.maxPoints;
          }
        } else if (answer.type === "drag_drop" && key.expectedPairs) {
          const expectedSet = new Set(
            key.expectedPairs.map((p) => `${p.itemId}::${p.targetId}`)
          );
          let matched = 0;
          const counted = new Set<string>();
          for (const pair of answer.pairs) {
            const sig = `${pair.itemId}::${pair.targetId}`;
            if (expectedSet.has(sig) && !counted.has(sig)) {
              matched += 1;
              counted.add(sig);
            }
          }
          const ratio =
            key.expectedPairs.length > 0 ? matched / key.expectedPairs.length : 0;
          bucket.earnedPoints += Number((ratio * key.maxPoints).toFixed(2));
        }
      }

      domainAccum.set(key.domain, bucket);
    }

    const domainResults = Array.from(domainAccum.entries()).map(
      ([domainKey, totals]) => {
        const domainCfg = ctx.config.domains[domainKey];
        const ratio =
          totals.maxPoints > 0
            ? Number((totals.earnedPoints / totals.maxPoints).toFixed(4))
            : 0;
        const band = pickBand(ratio, ctx.config.bands);
        return {
          domain: domainKey,
          title: domainCfg?.title ?? domainKey,
          earnedPoints: totals.earnedPoints,
          maxPoints: totals.maxPoints,
          ratio,
          bandCode: band.code,
          bandLabel: band.label,
          stimulationTips: domainCfg?.stimulationTips ?? [
            "Lakukan aktivitas bermain belajar singkat secara konsisten setiap hari.",
          ],
        };
      }
    );

    const totalEarned = domainResults.reduce((sum, d) => sum + d.earnedPoints, 0);
    const totalMax = domainResults.reduce((sum, d) => sum + d.maxPoints, 0);
    const overallRatio =
      totalMax > 0 ? Number((totalEarned / totalMax).toFixed(4)) : 0;
    const overallBand = pickBand(overallRatio, ctx.config.bands);
    // Kids assessments always give encouraging 1-5 stars (never 0)
    const starsEarned = Math.max(1, Math.min(5, Math.round(overallRatio * 4) + 1));

    const strongDomains = domainResults
      .filter((d) => d.ratio >= 0.75)
      .map((d) => `${d.title} (${d.bandLabel})`);

    const parentRecommendations = domainResults.flatMap((d) =>
      d.ratio < 0.8 ? d.stimulationTips : [d.stimulationTips[0]!]
    );

    return {
      totalScore: Math.round(overallRatio * 100),
      passed: null,
      engineVersion: this.version,
      breakdown: {
        strategy: "rubric_developmental",
        overallRatio,
        overallBandCode: overallBand.code,
        overallBandLabel: overallBand.label,
        starsEarned,
        domains: domainResults,
        answeredCount,
        totalQuestions: ctx.questions.length,
      },
      narrativeProfile: {
        headline: overallBand.label,
        teaser: `${overallBand.description} Anak meraih ${starsEarned} dari 5 bintang eksplorasi.`,
        fullSummary: `Observasi mencakup ${domainResults.length} area perkembangan utama dengan capaian keseluruhan ${Math.round(overallRatio * 100)}%. Pendampingan bermain di rumah sangat disarankan untuk memperkuat rasa percaya diri anak.`,
        strengths:
          strongDomains.length > 0
            ? strongDomains
            : [
                "Anak menunjukkan antusiasme menyelesaikan sesi eksplorasi dengan berani mencoba.",
              ],
        recommendations: parentRecommendations.slice(0, 5),
      },
    };
  },
};
