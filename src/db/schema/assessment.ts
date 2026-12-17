import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import type {
  AnswerKey,
  AssessmentCategory,
  AssessmentStatus,
  BehaviorConfig,
  InteractionType,
  QuestionPayload,
  ScoringConfig,
  ScoringStrategy,
  UiTheme,
} from "@/engine/schemas";
import { organizations } from "./auth";

export const assessments = pgTable(
  "assessments",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    category: text("category").$type<AssessmentCategory>().notNull(),
    status: text("status").$type<AssessmentStatus>().notNull().default("draft"),
    uiTheme: text("ui_theme").$type<UiTheme>().notNull().default("formal"),
    behaviorConfig: jsonb("behavior_config").$type<BehaviorConfig>().notNull(),
    scoringStrategy: text("scoring_strategy").$type<ScoringStrategy>().notNull(),
    scoringConfig: jsonb("scoring_config").$type<ScoringConfig>().notNull(),
    isPublic: boolean("is_public").notNull().default(false),
    durationSeconds: integer("duration_seconds").notNull().default(1800),
    priceIdr: integer("price_idr").notNull().default(0),
    reportPriceIdr: integer("report_price_idr").notNull().default(0),
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("assessments_org_idx").on(table.organizationId),
    index("assessments_cat_pub_idx").on(table.category, table.isPublic, table.status),
  ]
);

export const assessmentSections = pgTable(
  "assessment_sections",
  {
    id: text("id").primaryKey(),
    assessmentId: text("assessment_id")
      .notNull()
      .references(() => assessments.id, { onDelete: "cascade" }),
    code: text("code").notNull(),
    title: text("title").notNull(),
    instructions: text("instructions"),
    orderIndex: integer("order_index").notNull().default(1),
    durationSeconds: integer("duration_seconds"),
    passingThreshold: integer("passing_threshold"),
  },
  (table) => [index("sections_assessment_idx").on(table.assessmentId, table.orderIndex)]
);

export const questions = pgTable(
  "questions",
  {
    id: text("id").primaryKey(),
    assessmentId: text("assessment_id")
      .notNull()
      .references(() => assessments.id, { onDelete: "cascade" }),
    sectionId: text("section_id")
      .notNull()
      .references(() => assessmentSections.id, { onDelete: "cascade" }),
    orderIndex: integer("order_index").notNull(),
    interactionType: text("interaction_type").$type<InteractionType>().notNull(),
    payload: jsonb("payload").$type<QuestionPayload>().notNull(),
    answerKey: jsonb("answer_key").$type<AnswerKey>().notNull(),
    explanationMd: text("explanation_md"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("questions_assessment_order_idx").on(table.assessmentId, table.orderIndex),
    index("questions_section_idx").on(table.sectionId),
  ]
);
