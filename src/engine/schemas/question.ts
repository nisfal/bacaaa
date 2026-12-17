import { z } from "zod";

export const InteractionTypeSchema = z.enum([
  "single_choice",
  "weighted_choice",
  "forced_choice",
  "likert_scale",
  "speed_grid",
  "audio_visual_choice",
  "drag_drop",
]);
export type InteractionType = z.infer<typeof InteractionTypeSchema>;

export const QuestionMediaSchema = z
  .object({
    imageUrl: z.string().url().nullable().optional(),
    audioUrl: z.string().url().nullable().optional(),
    imageAlt: z.string().max(240).nullable().optional(),
  })
  .optional();

export const ChoiceOptionSchema = z.object({
  id: z.string().min(1).max(32),
  text: z.string().min(1).max(1000),
  imageUrl: z.string().url().nullable().optional(),
  accentColor: z.string().max(32).optional(),
});
export type ChoiceOption = z.infer<typeof ChoiceOptionSchema>;

export const DragDropItemSchema = z.object({
  id: z.string().min(1).max(32),
  label: z.string().min(1).max(120),
  imageUrl: z.string().url().nullable().optional(),
});

export const DragDropTargetSchema = z.object({
  id: z.string().min(1).max(32),
  label: z.string().min(1).max(120),
});

/**
 * Client-safe question payload. NEVER contains answer keys or scoring weights.
 */
export const QuestionPayloadSchema = z.object({
  prompt: z.string().min(1).max(4000),
  instruction: z.string().max(500).optional(),
  media: QuestionMediaSchema,
  options: z.array(ChoiceOptionSchema).optional(),
  // For likert_scale
  scaleMin: z.number().int().min(1).max(10).optional(),
  scaleMax: z.number().int().min(2).max(10).optional(),
  scaleMinLabel: z.string().max(100).optional(),
  scaleMaxLabel: z.string().max(100).optional(),
  // For speed_grid (Kraepelin column)
  columnIndex: z.number().int().min(1).optional(),
  digits: z.array(z.number().int().min(0).max(9)).optional(),
  columnDurationSeconds: z.number().int().min(5).max(120).optional(),
  // For drag_drop (Kids matching)
  dragItems: z.array(DragDropItemSchema).optional(),
  dropTargets: z.array(DragDropTargetSchema).optional(),
  // For kids instant positive feedback text (never reveals exam answer key in CPNS)
  positiveReinforcement: z.string().max(200).optional(),
});

export type QuestionPayload = z.infer<typeof QuestionPayloadSchema>;

/**
 * Server-only answer key. Stripped by DTO before sending to exam runner.
 */
export const AnswerKeySchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("exact_option"),
    correctOptionId: z.string().min(1),
    correctScore: z.number().default(5),
    wrongScore: z.number().default(0),
    emptyScore: z.number().default(0),
  }),
  z.object({
    type: z.literal("weighted_options"),
    weights: z.record(z.string(), z.number()),
  }),
  z.object({
    type: z.literal("dimension_weights"),
    mostWeights: z.record(z.string(), z.record(z.string(), z.number())),
    leastWeights: z.record(z.string(), z.record(z.string(), z.number())),
  }),
  z.object({
    type: z.literal("likert_dimension"),
    dimension: z.string().min(1),
    direction: z.union([z.literal(1), z.literal(-1)]).default(1),
  }),
  z.object({
    type: z.literal("speed_column"),
    expectedSums: z.array(z.number().int().min(0).max(9)).min(1),
  }),
  z.object({
    type: z.literal("developmental_rubric"),
    domain: z.string().min(1),
    correctOptionId: z.string().optional(),
    expectedPairs: z
      .array(
        z.object({
          itemId: z.string().min(1),
          targetId: z.string().min(1),
        })
      )
      .optional(),
    maxPoints: z.number().positive().default(1),
  }),
]);

export type AnswerKey = z.infer<typeof AnswerKeySchema>;

export const WeightedCategoryScoringConfigSchema = z.object({
  strategy: z.literal("weighted_category"),
  requireAllSectionsPass: z.boolean().default(true),
  totalPassingScore: z.number().nullable().optional(),
  sections: z.record(
    z.string(),
    z.object({
      title: z.string(),
      passingThreshold: z.number().min(0),
      maxScore: z.number().positive(),
    })
  ),
});

export const DimensionProfileTemplateSchema = z.object({
  code: z.string().min(1),
  label: z.string().min(1),
  teaser: z.string().min(1),
  summary: z.string().min(1),
  strengths: z.array(z.string()).min(1),
  growthAreas: z.array(z.string()).min(1),
  recommendedRoles: z.array(z.string()).optional(),
});

export const DimensionMatrixScoringConfigSchema = z.object({
  strategy: z.literal("dimension_matrix"),
  dimensions: z.array(z.string().min(1)).min(2),
  dimensionLabels: z.record(z.string(), z.string()),
  minRawScore: z.number().default(-24),
  maxRawScore: z.number().default(24),
  profiles: z.record(z.string(), DimensionProfileTemplateSchema),
});

export const SpeedAccuracyScoringConfigSchema = z.object({
  strategy: z.literal("speed_accuracy"),
  targetItemsPerColumn: z.number().positive().default(10),
  highAccuracyThreshold: z.number().min(0).max(1).default(0.9),
});

export const DevelopmentalBandSchema = z.object({
  code: z.string().min(1),
  label: z.string().min(1),
  minRatio: z.number().min(0).max(1),
  maxRatio: z.number().min(0).max(1),
  description: z.string().min(1),
});

export const RubricDevelopmentalScoringConfigSchema = z.object({
  strategy: z.literal("rubric_developmental"),
  domains: z.record(
    z.string(),
    z.object({
      title: z.string(),
      stimulationTips: z.array(z.string()).min(1),
    })
  ),
  bands: z.array(DevelopmentalBandSchema).min(2),
});

export const ScoringConfigSchema = z.discriminatedUnion("strategy", [
  WeightedCategoryScoringConfigSchema,
  DimensionMatrixScoringConfigSchema,
  SpeedAccuracyScoringConfigSchema,
  RubricDevelopmentalScoringConfigSchema,
]);

export type ScoringConfig = z.infer<typeof ScoringConfigSchema>;
export type WeightedCategoryScoringConfig = z.infer<typeof WeightedCategoryScoringConfigSchema>;
export type DimensionMatrixScoringConfig = z.infer<typeof DimensionMatrixScoringConfigSchema>;
export type SpeedAccuracyScoringConfig = z.infer<typeof SpeedAccuracyScoringConfigSchema>;
export type RubricDevelopmentalScoringConfig = z.infer<typeof RubricDevelopmentalScoringConfigSchema>;
