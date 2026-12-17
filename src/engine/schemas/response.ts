import { z } from "zod";

const BaseAnswerResponseSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("single_choice"),
    optionId: z.string().min(1),
  }),
  z.object({
    type: z.literal("weighted_choice"),
    optionId: z.string().min(1),
  }),
  z.object({
    type: z.literal("forced_choice"),
    mostOptionId: z.string().min(1),
    leastOptionId: z.string().min(1),
  }),
  z.object({
    type: z.literal("likert_scale"),
    value: z.number().int().min(1).max(10),
  }),
  z.object({
    type: z.literal("speed_grid"),
    columnIndex: z.number().int().min(1),
    entries: z.array(z.number().int().min(0).max(9)),
    durationMs: z.number().int().min(0),
  }),
  z.object({
    type: z.literal("audio_visual_choice"),
    optionId: z.string().min(1),
  }),
  z.object({
    type: z.literal("drag_drop"),
    pairs: z.array(
      z.object({
        itemId: z.string().min(1),
        targetId: z.string().min(1),
      })
    ),
  }),
]);

export const AnswerResponseSchema = BaseAnswerResponseSchema.superRefine(
  (value, ctx) => {
    if (
      value.type === "forced_choice" &&
      value.mostOptionId === value.leastOptionId
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["leastOptionId"],
        message:
          "Pilihan PALING dan PALING TIDAK menggambarkan diri tidak boleh sama.",
      });
    }
  }
);

export type AnswerResponse = z.infer<typeof AnswerResponseSchema>;

export const AnswerInputItemSchema = z.object({
  questionId: z.string().min(1),
  response: AnswerResponseSchema,
  isFlagged: z.boolean().default(false),
  timeSpentMs: z.number().int().min(0).max(86_400_000).default(0),
});

export type AnswerInputItem = z.infer<typeof AnswerInputItemSchema>;

export const BatchSyncAnswersSchema = z.object({
  clientSyncedAt: z.string().datetime().optional(),
  answers: z.array(AnswerInputItemSchema).min(1).max(200),
});

export const SubmitAttemptSchema = z.object({
  submissionReason: z
    .enum(["manual", "timer_expired", "anti_cheat_limit"])
    .default("manual"),
  finalAnswers: z.array(AnswerInputItemSchema).max(200).optional(),
});

export const TelemetryEventSchema = z.object({
  event: z.enum(["tab_switch", "window_blur", "fullscreen_exit"]),
  occurredAt: z.string().datetime().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});
