import { z } from "zod";

export const AssessmentCategorySchema = z.enum(["cpns", "psychology", "kids"]);
export type AssessmentCategory = z.infer<typeof AssessmentCategorySchema>;

export const UiThemeSchema = z.enum(["formal", "minimal", "playful"]);
export type UiTheme = z.infer<typeof UiThemeSchema>;

export const ScoringStrategySchema = z.enum([
  "weighted_category",
  "dimension_matrix",
  "speed_accuracy",
  "rubric_developmental",
]);
export type ScoringStrategy = z.infer<typeof ScoringStrategySchema>;

export const AssessmentStatusSchema = z.enum(["draft", "published", "archived"]);
export type AssessmentStatus = z.infer<typeof AssessmentStatusSchema>;

export const BehaviorConfigSchema = z.object({
  strictTimer: z.boolean().default(true),
  allowBackNavigation: z.boolean().default(true),
  allowFlagUncertain: z.boolean().default(true),
  showInstantFeedback: z.boolean().default(false),
  randomizeQuestions: z.boolean().default(false),
  randomizeOptions: z.boolean().default(false),
  requireFullscreen: z.boolean().default(false),
  maxTabSwitches: z.number().int().min(0).nullable().default(null),
  autoSubmitOnExpire: z.boolean().default(true),
  sectionLocked: z.boolean().default(false),
});

export type BehaviorConfig = z.infer<typeof BehaviorConfigSchema>;

export const BEHAVIOR_PRESETS: Record<AssessmentCategory, BehaviorConfig> = {
  cpns: {
    strictTimer: true,
    allowBackNavigation: true,
    allowFlagUncertain: true,
    showInstantFeedback: false,
    randomizeQuestions: false,
    randomizeOptions: false,
    requireFullscreen: true,
    maxTabSwitches: 3,
    autoSubmitOnExpire: true,
    sectionLocked: false,
  },
  psychology: {
    strictTimer: false,
    allowBackNavigation: true,
    allowFlagUncertain: false,
    showInstantFeedback: false,
    randomizeQuestions: false,
    randomizeOptions: false,
    requireFullscreen: false,
    maxTabSwitches: null,
    autoSubmitOnExpire: true,
    sectionLocked: false,
  },
  kids: {
    strictTimer: false,
    allowBackNavigation: false,
    allowFlagUncertain: false,
    showInstantFeedback: true,
    randomizeQuestions: false,
    randomizeOptions: false,
    requireFullscreen: false,
    maxTabSwitches: null,
    autoSubmitOnExpire: false,
    sectionLocked: false,
  },
};

export const OrganizationBrandingSchema = z.object({
  logoUrl: z.string().url().nullable().optional(),
  primaryColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default("#0F766E"),
  tagline: z.string().max(120).optional(),
});

export type OrganizationBranding = z.infer<typeof OrganizationBrandingSchema>;
