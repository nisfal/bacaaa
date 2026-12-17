import type {
  ScoringEvaluationOutput,
  WeightedCategoryScoringConfig,
} from "@/engine/schemas";
import type { ScoringContext, ScoringEvaluator } from "./types";

export const weightedCategoryEvaluator: ScoringEvaluator<WeightedCategoryScoringConfig> = {
  strategy: "weighted_category",
  version: "1.0.0",

  evaluate(ctx: ScoringContext<WeightedCategoryScoringConfig>): ScoringEvaluationOutput {
    const sectionById = new Map(ctx.sections.map((s) => [s.id, s]));

    const sectionStats = new Map<
      string,
      {
        code: string;
        title: string;
        score: number;
        maxScore: number;
        passingThreshold: number;
        correct: number;
        wrong: number;
        unanswered: number;
        questionCount: number;
      }
    >();

    for (const sec of ctx.sections) {
      const cfg = ctx.config.sections[sec.code];
      sectionStats.set(sec.id, {
        code: sec.code,
        title: cfg?.title ?? sec.title,
        score: 0,
        maxScore: cfg?.maxScore ?? 0,
        passingThreshold: cfg?.passingThreshold ?? sec.passingThreshold ?? 0,
        correct: 0,
        wrong: 0,
        unanswered: 0,
        questionCount: 0,
      });
    }

    let answeredCount = 0;

    for (const q of ctx.questions) {
      const sec = sectionById.get(q.sectionId);
      const stat = sectionStats.get(q.sectionId);
      if (!sec || !stat) continue;

      stat.questionCount += 1;
      const answer = ctx.answers[q.id];

      if (q.answerKey.type === "exact_option") {
        if (!ctx.config.sections[sec.code]?.maxScore) {
          stat.maxScore += q.answerKey.correctScore;
        }
        if (!answer || answer.type !== "single_choice") {
          stat.unanswered += 1;
          stat.score += q.answerKey.emptyScore;
        } else {
          answeredCount += 1;
          if (answer.optionId === q.answerKey.correctOptionId) {
            stat.correct += 1;
            stat.score += q.answerKey.correctScore;
          } else {
            stat.wrong += 1;
            stat.score += q.answerKey.wrongScore;
          }
        }
      } else if (q.answerKey.type === "weighted_options") {
        const optionWeights = Object.values(q.answerKey.weights);
        const maxOptionWeight = optionWeights.length > 0 ? Math.max(...optionWeights) : 5;
        if (!ctx.config.sections[sec.code]?.maxScore) {
          stat.maxScore += maxOptionWeight;
        }
        if (
          !answer ||
          (answer.type !== "weighted_choice" && answer.type !== "single_choice")
        ) {
          stat.unanswered += 1;
        } else {
          answeredCount += 1;
          const earned = q.answerKey.weights[answer.optionId] ?? 0;
          stat.score += earned;
          if (earned === maxOptionWeight) {
            stat.correct += 1;
          } else if (earned <= 1) {
            stat.wrong += 1;
          }
        }
      }
    }

    const sectionResults = Array.from(sectionStats.values()).map((s) => ({
      ...s,
      passed: s.score >= s.passingThreshold,
    }));

    const totalScore = sectionResults.reduce((acc, s) => acc + s.score, 0);
    const maxTotalScore = sectionResults.reduce((acc, s) => acc + s.maxScore, 0);
    const allSectionsPassed = sectionResults.every((s) => s.passed);
    const totalThresholdPassed =
      ctx.config.totalPassingScore == null ||
      totalScore >= ctx.config.totalPassingScore;
    const passed = ctx.config.requireAllSectionsPass
      ? allSectionsPassed && totalThresholdPassed
      : totalThresholdPassed;

    const failedSections = sectionResults.filter((s) => !s.passed);
    const strongSections = sectionResults
      .filter((s) => s.maxScore > 0 && s.score / s.maxScore >= 0.75)
      .map((s) => `${s.code} (${s.score}/${s.maxScore})`);

    const recommendations =
      failedSections.length > 0
        ? failedSections.map(
            (s) =>
              `Fokus latihan ulang pada sub-tes ${s.code} (skor ${s.score}, target ambang batas ${s.passingThreshold}).`
          )
        : [
            "Pertahankan konsistensi waktu pengerjaan agar margin di atas passing grade makin aman.",
            "Pelajari pembahasan pada soal yang masih ragu atau bernilai bobot TKP di bawah 5.",
          ];

    return {
      totalScore,
      passed,
      engineVersion: this.version,
      breakdown: {
        strategy: "weighted_category",
        sections: sectionResults,
        totalScore,
        maxTotalScore,
        passed,
        answeredCount,
        totalQuestions: ctx.questions.length,
      },
      narrativeProfile: {
        headline: passed
          ? "Memenuhi Ambang Batas Kelulusan"
          : "Belum Memenuhi Seluruh Ambang Batas",
        teaser: passed
          ? `Total skor Anda ${totalScore} dari ${maxTotalScore} dan seluruh sub-tes memenuhi nilai ambang batas.`
          : `Total skor Anda ${totalScore} dari ${maxTotalScore}, dengan ${failedSections.length} sub-tes belum melampaui ambang batas.`,
        fullSummary: passed
          ? `Kinerja simulasi CAT menunjukkan kesiapan solid pada seluruh komponen ujian (${sectionResults.map((s) => `${s.code}: ${s.score}`).join(", ")}).`
          : `Evaluasi menunjukkan area prioritas perbaikan pada sub-tes ${failedSections.map((s) => s.code).join(", ")} agar memenuhi passing grade resmi.`,
        strengths:
          strongSections.length > 0
            ? strongSections.map((label) => `Penguasaan sangat baik pada ${label}`)
            : [`Telah menyelesaikan ${answeredCount} dari ${ctx.questions.length} butir soal.`],
        recommendations,
      },
    };
  },
};
