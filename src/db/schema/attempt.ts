import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  real,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import type {
  AnswerResponse,
  NarrativeProfile,
  ResultBreakdown,
} from "@/engine/schemas";
import { organizations, users } from "./auth";
import { assessments, questions } from "./assessment";

export interface AttemptTelemetry {
  tabSwitchCount: number;
  windowBlurCount: number;
  fullscreenExitCount: number;
  flaggedForReview: boolean;
  events: Array<{
    event: string;
    occurredAt: string;
  }>;
}

export type AttemptStatus =
  | "in_progress"
  | "submitted"
  | "scoring"
  | "completed"
  | "expired"
  | "flagged";

export const testAttempts = pgTable(
  "test_attempts",
  {
    id: text("id").primaryKey(),
    assessmentId: text("assessment_id")
      .notNull()
      .references(() => assessments.id, { onDelete: "cascade" }),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    status: text("status").$type<AttemptStatus>().notNull().default("in_progress"),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    submittedAt: timestamp("submitted_at", { withTimezone: true }),
    telemetry: jsonb("telemetry")
      .$type<AttemptTelemetry>()
      .notNull()
      .default({
        tabSwitchCount: 0,
        windowBlurCount: 0,
        fullscreenExitCount: 0,
        flaggedForReview: false,
        events: [],
      }),
    assessmentVersion: integer("assessment_version").notNull().default(1),
    submissionReason: text("submission_reason"),
  },
  (table) => [
    index("attempts_user_assessment_idx").on(table.userId, table.assessmentId),
    index("attempts_org_status_idx").on(table.organizationId, table.status),
  ]
);

export const attemptAnswers = pgTable(
  "attempt_answers",
  {
    id: text("id").primaryKey(),
    attemptId: text("attempt_id")
      .notNull()
      .references(() => testAttempts.id, { onDelete: "cascade" }),
    questionId: text("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    response: jsonb("response").$type<AnswerResponse>().notNull(),
    isFlagged: boolean("is_flagged").notNull().default(false),
    timeSpentMs: integer("time_spent_ms").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("attempt_answers_attempt_question_uidx").on(
      table.attemptId,
      table.questionId
    ),
  ]
);

export const attemptResults = pgTable("attempt_results", {
  id: text("id").primaryKey(),
  attemptId: text("attempt_id")
    .notNull()
    .unique()
    .references(() => testAttempts.id, { onDelete: "cascade" }),
  totalScore: real("total_score"),
  passed: boolean("passed"),
  breakdown: jsonb("breakdown").$type<ResultBreakdown>().notNull(),
  narrativeProfile: jsonb("narrative_profile").$type<NarrativeProfile>().notNull(),
  pdfStorageKey: text("pdf_storage_key"),
  engineVersion: text("engine_version").notNull().default("1.0.0"),
  computedAt: timestamp("computed_at", { withTimezone: true }).notNull().defaultNow(),
});
