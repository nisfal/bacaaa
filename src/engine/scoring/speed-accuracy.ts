import type {
  ScoringEvaluationOutput,
  SpeedAccuracyScoringConfig,
} from "@/engine/schemas";
import type { ScoringContext, ScoringEvaluator } from "./types";

export const speedAccuracyEvaluator: ScoringEvaluator<SpeedAccuracyScoringConfig> = {
  strategy: "speed_accuracy",
  version: "1.0.0",

  evaluate(ctx: ScoringContext<SpeedAccuracyScoringConfig>): ScoringEvaluationOutput {
    const columns: Array<{
      columnIndex: number;
      attempted: number;
      correct: number;
      errors: number;
      accuracyRate: number;
    }> = [];

    let totalAttempted = 0;
    let totalCorrect = 0;
    let totalErrors = 0;

    ctx.questions.forEach((q, idx) => {
      if (q.answerKey.type !== "speed_column") return;
      const answer = ctx.answers[q.id];
      const expected = q.answerKey.expectedSums;
      const entries =
        answer && answer.type === "speed_grid" ? answer.entries : [];

      const attempted = Math.min(entries.length, expected.length);
      let correct = 0;
      for (let i = 0; i < attempted; i++) {
        if (entries[i] === expected[i]) {
          correct += 1;
        }
      }
      const errors = Math.max(0, attempted - correct);
      const accuracyRate = attempted > 0 ? Number((correct / attempted).toFixed(4)) : 0;

      totalAttempted += attempted;
      totalCorrect += correct;
      totalErrors += errors;

      columns.push({
        columnIndex:
          answer && answer.type === "speed_grid" ? answer.columnIndex : idx + 1,
        attempted,
        correct,
        errors,
        accuracyRate,
      });
    });

    const colCount = Math.max(1, columns.length);
    const averageSpeedPerColumn = Number((totalAttempted / colCount).toFixed(2));
    const accuracyPercentage =
      totalAttempted > 0
        ? Number(((totalCorrect / totalAttempted) * 100).toFixed(1))
        : 0;

    // Stability from coefficient of variation of attempted counts across columns
    const mean = averageSpeedPerColumn;
    const variance =
      columns.reduce((acc, c) => acc + Math.pow(c.attempted - mean, 2), 0) / colCount;
    const stdDev = Math.sqrt(variance);
    const stabilityScore =
      mean > 0
        ? Math.round(Math.max(0, Math.min(100, (1 - stdDev / Math.max(mean, 1)) * 100)))
        : 0;

    // Endurance trend: compare second half vs first half correct rate
    const midpoint = Math.floor(columns.length / 2);
    const firstHalfAvg =
      midpoint > 0
        ? columns.slice(0, midpoint).reduce((s, c) => s + c.correct, 0) / midpoint
        : 0;
    const secondHalfSlice = columns.slice(midpoint);
    const secondHalfAvg =
      secondHalfSlice.length > 0
        ? secondHalfSlice.reduce((s, c) => s + c.correct, 0) / secondHalfSlice.length
        : 0;

    let enduranceTrend: "meningkat" | "stabil" | "menurun" = "stabil";
    if (secondHalfAvg - firstHalfAvg >= 0.75) {
      enduranceTrend = "meningkat";
    } else if (firstHalfAvg - secondHalfAvg >= 0.75) {
      enduranceTrend = "menurun";
    }

    // Composite index 0-100 for leaderboard / quick summary
    const speedRatio = Math.min(
      1,
      averageSpeedPerColumn / Math.max(1, ctx.config.targetItemsPerColumn)
    );
    const compositeScore = Math.round(
      speedRatio * 45 + (accuracyPercentage / 100) * 40 + (stabilityScore / 100) * 15
    );

    const highAccuracy = accuracyPercentage >= ctx.config.highAccuracyThreshold * 100;

    return {
      totalScore: compositeScore,
      passed: null,
      engineVersion: this.version,
      breakdown: {
        strategy: "speed_accuracy",
        totalAttempted,
        totalCorrect,
        totalErrors,
        averageSpeedPerColumn,
        accuracyPercentage,
        stabilityScore,
        enduranceTrend,
        columns,
      },
      narrativeProfile: {
        headline: highAccuracy
          ? "Ketelitian Tinggi dengan Ritme Terkontrol"
          : "Kecepatan Aktif dengan Ruang Peningkatan Ketelitian",
        teaser: `Rata-rata ${averageSpeedPerColumn} hitungan/kolom dengan akurasi ${accuracyPercentage}% dan tren ketahanan ${enduranceTrend}.`,
        fullSummary: `Dari ${totalAttempted} penjumlahan pada ${columns.length} kolom, Anda menjawab benar ${totalCorrect} butir (${accuracyPercentage}%) dengan indeks stabilitas kerja ${stabilityScore}/100.`,
        strengths: [
          `Akurasi kerja tercatat sebesar ${accuracyPercentage}% (${totalCorrect} benar dari ${totalAttempted}).`,
          `Indeks kestabilan ritme antarkolom berada di angka ${stabilityScore}/100.`,
        ],
        recommendations: [
          enduranceTrend === "menurun"
            ? "Latih manajemen pernapasan dan tempo awal agar energi konsentrasi tetap terjaga pada kolom akhir."
            : "Pertahankan konsistensi ritme antarkolom sambil bertahap menaikkan kecepatan penjumlahan.",
          totalErrors > 2
            ? "Periksa ulang penjumlahan angka besar (7-9) karena kesalahan satuan paling sering muncul di rentang tersebut."
            : "Tingkat kesalahan sangat rendah; Anda dapat meningkatkan kecepatan input secara bertahap.",
        ],
      },
    };
  },
};
