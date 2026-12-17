import { z } from "zod";

export const WeightedCategorySectionResultSchema = z.object({
  code: z.string(),
  title: z.string(),
  score: z.number(),
  maxScore: z.number(),
  passingThreshold: z.number(),
  passed: z.boolean(),
  correct: z.number().int().min(0),
  wrong: z.number().int().min(0),
  unanswered: z.number().int().min(0),
  questionCount: z.number().int().min(0),
});

export const WeightedCategoryBreakdownSchema = z.object({
  strategy: z.literal("weighted_category"),
  sections: z.array(WeightedCategorySectionResultSchema),
  totalScore: z.number(),
  maxTotalScore: z.number(),
  passed: z.boolean(),
  answeredCount: z.number().int().min(0),
  totalQuestions: z.number().int().min(0),
});

export const DimensionMatrixBreakdownSchema = z.object({
  strategy: z.literal("dimension_matrix"),
  dimensions: z.record(
    z.string(),
    z.object({
      label: z.string(),
      raw: z.number(),
      normalized: z.number().min(0).max(100),
    })
  ),
  primaryProfile: z.string(),
  secondaryDimension: z.string(),
  profileLabel: z.string(),
  answeredCount: z.number().int().min(0),
  totalQuestions: z.number().int().min(0),
});

export const SpeedAccuracyColumnMetricSchema = z.object({
  columnIndex: z.number().int().min(1),
  attempted: z.number().int().min(0),
  correct: z.number().int().min(0),
  errors: z.number().int().min(0),
  accuracyRate: z.number().min(0).max(1),
});

export const SpeedAccuracyBreakdownSchema = z.object({
  strategy: z.literal("speed_accuracy"),
  totalAttempted: z.number().int().min(0),
  totalCorrect: z.number().int().min(0),
  totalErrors: z.number().int().min(0),
  averageSpeedPerColumn: z.number(),
  accuracyPercentage: z.number().min(0).max(100),
  stabilityScore: z.number().min(0).max(100),
  enduranceTrend: z.enum(["meningkat", "stabil", "menurun"]),
  columns: z.array(SpeedAccuracyColumnMetricSchema),
});

export const RubricDomainScoreSchema = z.object({
  domain: z.string(),
  title: z.string(),
  earnedPoints: z.number(),
  maxPoints: z.number(),
  ratio: z.number().min(0).max(1),
  bandCode: z.string(),
  bandLabel: z.string(),
  stimulationTips: z.array(z.string()),
});

export const RubricDevelopmentalBreakdownSchema = z.object({
  strategy: z.literal("rubric_developmental"),
  overallRatio: z.number().min(0).max(1),
  overallBandCode: z.string(),
  overallBandLabel: z.string(),
  starsEarned: z.number().int().min(1).max(5),
  domains: z.array(RubricDomainScoreSchema),
  answeredCount: z.number().int().min(0),
  totalQuestions: z.number().int().min(0),
});

export const ResultBreakdownSchema = z.discriminatedUnion("strategy", [
  WeightedCategoryBreakdownSchema,
  DimensionMatrixBreakdownSchema,
  SpeedAccuracyBreakdownSchema,
  RubricDevelopmentalBreakdownSchema,
]);

export type ResultBreakdown = z.infer<typeof ResultBreakdownSchema>;

export const NarrativeProfileSchema = z.object({
  headline: z.string(),
  teaser: z.string(),
  fullSummary: z.string(),
  strengths: z.array(z.string()),
  recommendations: z.array(z.string()),
  recommendedRoles: z.array(z.string()).optional(),
});

export type NarrativeProfile = z.infer<typeof NarrativeProfileSchema>;

export interface ScoringEvaluationOutput {
  totalScore: number | null;
  passed: boolean | null;
  breakdown: ResultBreakdown;
  narrativeProfile: NarrativeProfile;
  engineVersion: string;
}
