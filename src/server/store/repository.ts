import { and, asc, desc, eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import {
  SEED_ACCESS_TOKENS,
  SEED_ASSESSMENTS,
  SEED_LEADERBOARD_SAMPLE,
  SEED_MEMBERSHIPS,
  SEED_ORGANIZATIONS,
  SEED_QUESTIONS,
  SEED_SECTIONS,
  SEED_USERS,
} from "@/db/seed/data";
import type { AnswerInputItem, AssessmentCategory } from "@/engine/schemas";
import { ApiError } from "@/lib/api-response";
import { runtimeFlags } from "@/lib/env";
import { examRedis } from "@/lib/redis";
import { createId, generateAccessCode } from "@/lib/utils";
import type {
  AccessTokenRecord,
  AssessmentRecord,
  AttemptAnswerRecord,
  AttemptRecord,
  AttemptResultRecord,
  ClientSafeQuestion,
  CreditLedgerRecord,
  EntitlementRecord,
  OrganizationRecord,
  QuestionRecord,
  SectionRecord,
  UserRecord,
} from "./types";

interface MemoryDatabase {
  initialized: boolean;
  organizations: Map<string, OrganizationRecord>;
  users: Map<string, UserRecord>;
  memberships: Map<string, { organizationId: string; userId: string; role: string }>;
  assessments: Map<string, AssessmentRecord>;
  sections: Map<string, SectionRecord>;
  questions: Map<string, QuestionRecord>;
  attempts: Map<string, AttemptRecord>;
  answers: Map<string, AttemptAnswerRecord>;
  results: Map<string, AttemptResultRecord>;
  entitlements: Map<string, EntitlementRecord>;
  accessTokens: Map<string, AccessTokenRecord>;
  creditLedger: CreditLedgerRecord[];
}

const globalStore = globalThis as unknown as {
  __assessmentMemoryDb?: MemoryDatabase;
};

function getMemoryDb(): MemoryDatabase {
  if (!globalStore.__assessmentMemoryDb) {
    const nowIso = new Date().toISOString();
    const db: MemoryDatabase = {
      initialized: true,
      organizations: new Map(),
      users: new Map(),
      memberships: new Map(),
      assessments: new Map(),
      sections: new Map(),
      questions: new Map(),
      attempts: new Map(),
      answers: new Map(),
      results: new Map(),
      entitlements: new Map(),
      accessTokens: new Map(),
      creditLedger: [
        {
          id: "led_seed_bimbel_01",
          organizationId: "org_bimbel_nusantara",
          delta: 500,
          balanceAfter: 500,
          reason: "initial_b2b_credit_allocation",
          referenceId: "seed",
          createdAt: nowIso,
        },
      ],
    };

    for (const org of SEED_ORGANIZATIONS) {
      db.organizations.set(org.id, { ...org });
    }
    for (const u of SEED_USERS) {
      db.users.set(u.id, { ...u });
    }
    for (const m of SEED_MEMBERSHIPS) {
      db.memberships.set(`${m.organizationId}::${m.userId}`, {
        organizationId: m.organizationId,
        userId: m.userId,
        role: m.role,
      });
    }
    for (const a of SEED_ASSESSMENTS) {
      db.assessments.set(a.id, { ...a, createdAt: nowIso });
    }
    for (const s of SEED_SECTIONS) {
      db.sections.set(s.id, { ...s });
    }
    for (const q of SEED_QUESTIONS) {
      db.questions.set(q.id, { ...q });
    }
    for (const t of SEED_ACCESS_TOKENS) {
      db.accessTokens.set(t.code, { ...t, createdAt: nowIso });
    }

    // Seed sample national leaderboard entries for CPNS
    for (const entry of SEED_LEADERBOARD_SAMPLE) {
      void examRedis.recordLeaderboardScore(
        "tryout-cpns-skd-nasional-batch-1",
        entry.memberId,
        entry.score,
        {
          displayName: entry.displayName,
          passed: entry.passed,
          durationSeconds: entry.durationSeconds,
        }
      );
    }

    globalStore.__assessmentMemoryDb = db;
  }

  return globalStore.__assessmentMemoryDb;
}

export function toClientSafeQuestions(questions: QuestionRecord[]): ClientSafeQuestion[] {
  return questions.map((q) => ({
    id: q.id,
    sectionId: q.sectionId,
    orderIndex: q.orderIndex,
    interactionType: q.interactionType,
    payload: q.payload,
  }));
}

export const store = {
  async getUserById(userId: string): Promise<UserRecord | null> {
    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      const row = await db.query.users.findFirst({
        where: eq(schema.users.id, userId),
      });
      if (!row) return null;
      return {
        id: row.id,
        name: row.name,
        email: row.email,
        globalRole: row.globalRole,
      };
    }
    return getMemoryDb().users.get(userId) ?? null;
  },

  async createLocalUser(input: { name: string; email: string }): Promise<UserRecord> {
    const db = getMemoryDb();
    const existing = Array.from(db.users.values()).find(
      (u) => u.email.toLowerCase() === input.email.toLowerCase()
    );
    if (existing) return existing;
    const created: UserRecord = {
      id: createId("usr"),
      name: input.name,
      email: input.email.toLowerCase(),
      globalRole: "participant",
    };
    db.users.set(created.id, created);
    db.memberships.set(`org_platform::${created.id}`, {
      organizationId: "org_platform",
      userId: created.id,
      role: "participant",
    });
    return created;
  },

  async getOrganizationById(orgId: string): Promise<OrganizationRecord | null> {
    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      const row = await db.query.organizations.findFirst({
        where: eq(schema.organizations.id, orgId),
      });
      if (!row) return null;
      return {
        id: row.id,
        slug: row.slug,
        name: row.name,
        brandingJson: row.brandingJson,
        plan: row.plan,
        creditBalance: row.creditBalance,
      };
    }
    return getMemoryDb().organizations.get(orgId) ?? null;
  },

  async listUserOrganizations(
    userId: string
  ): Promise<Array<OrganizationRecord & { role: string }>> {
    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      const rows = await db
        .select({
          org: schema.organizations,
          role: schema.organizationMembers.role,
        })
        .from(schema.organizationMembers)
        .innerJoin(
          schema.organizations,
          eq(schema.organizationMembers.organizationId, schema.organizations.id)
        )
        .where(eq(schema.organizationMembers.userId, userId));

      return rows.map((r) => ({
        id: r.org.id,
        slug: r.org.slug,
        name: r.org.name,
        brandingJson: r.org.brandingJson,
        plan: r.org.plan,
        creditBalance: r.org.creditBalance,
        role: r.role,
      }));
    }

    const mem = getMemoryDb();
    const result: Array<OrganizationRecord & { role: string }> = [];
    for (const member of mem.memberships.values()) {
      if (member.userId === userId) {
        const org = mem.organizations.get(member.organizationId);
        if (org) {
          result.push({ ...org, role: member.role });
        }
      }
    }
    return result;
  },

  async getMembershipRole(
    organizationId: string,
    userId: string
  ): Promise<string | null> {
    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      const row = await db.query.organizationMembers.findFirst({
        where: and(
          eq(schema.organizationMembers.organizationId, organizationId),
          eq(schema.organizationMembers.userId, userId)
        ),
      });
      return row?.role ?? null;
    }
    return (
      getMemoryDb().memberships.get(`${organizationId}::${userId}`)?.role ?? null
    );
  },

  async listPublicAssessments(filters?: {
    category?: AssessmentCategory;
    search?: string;
  }): Promise<Array<AssessmentRecord & { questionCount: number; organizationName: string }>> {
    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      const rows = await db
        .select({
          assessment: schema.assessments,
          orgName: schema.organizations.name,
          questionCount: sql<number>`count(${schema.questions.id})::int`,
        })
        .from(schema.assessments)
        .innerJoin(
          schema.organizations,
          eq(schema.assessments.organizationId, schema.organizations.id)
        )
        .leftJoin(
          schema.questions,
          eq(schema.questions.assessmentId, schema.assessments.id)
        )
        .where(
          and(
            eq(schema.assessments.isPublic, true),
            eq(schema.assessments.status, "published"),
            filters?.category
              ? eq(schema.assessments.category, filters.category)
              : undefined
          )
        )
        .groupBy(schema.assessments.id, schema.organizations.name)
        .orderBy(desc(schema.assessments.createdAt));

      return rows
        .filter((r) => {
          if (!filters?.search) return true;
          const q = filters.search.toLowerCase();
          return (
            r.assessment.title.toLowerCase().includes(q) ||
            r.assessment.description.toLowerCase().includes(q)
          );
        })
        .map((r) => ({
          ...r.assessment,
          createdAt: r.assessment.createdAt.toISOString(),
          questionCount: r.questionCount,
          organizationName: r.orgName,
        }));
    }

    const mem = getMemoryDb();
    const list = Array.from(mem.assessments.values()).filter((a) => {
      if (!a.isPublic || a.status !== "published") return false;
      if (filters?.category && a.category !== filters.category) return false;
      if (filters?.search) {
        const q = filters.search.toLowerCase();
        if (
          !a.title.toLowerCase().includes(q) &&
          !a.description.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });

    return list.map((a) => {
      const questionCount = Array.from(mem.questions.values()).filter(
        (q) => q.assessmentId === a.id
      ).length;
      const org = mem.organizations.get(a.organizationId);
      return {
        ...a,
        questionCount,
        organizationName: org?.name ?? "bacaaa",
      };
    });
  },

  async listOrgAssessments(
    organizationId: string
  ): Promise<Array<AssessmentRecord & { questionCount: number }>> {
    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      const rows = await db
        .select({
          assessment: schema.assessments,
          questionCount: sql<number>`count(${schema.questions.id})::int`,
        })
        .from(schema.assessments)
        .leftJoin(
          schema.questions,
          eq(schema.questions.assessmentId, schema.assessments.id)
        )
        .where(eq(schema.assessments.organizationId, organizationId))
        .groupBy(schema.assessments.id)
        .orderBy(desc(schema.assessments.createdAt));

      return rows.map((r) => ({
        ...r.assessment,
        createdAt: r.assessment.createdAt.toISOString(),
        questionCount: r.questionCount,
      }));
    }

    const mem = getMemoryDb();
    return Array.from(mem.assessments.values())
      .filter((a) => a.organizationId === organizationId || organizationId === "org_bimbel_nusantara")
      .map((a) => ({
        ...a,
        questionCount: Array.from(mem.questions.values()).filter(
          (q) => q.assessmentId === a.id
        ).length,
      }));
  },

  async getAssessmentBySlug(slug: string): Promise<{
    assessment: AssessmentRecord;
    sections: SectionRecord[];
    questions: QuestionRecord[];
    organization: OrganizationRecord;
  } | null> {
    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      const assessment = await db.query.assessments.findFirst({
        where: eq(schema.assessments.slug, slug),
      });
      if (!assessment) return null;
      return this.getAssessmentBundleById(assessment.id);
    }

    const mem = getMemoryDb();
    const assessment = Array.from(mem.assessments.values()).find(
      (a) => a.slug === slug
    );
    if (!assessment) return null;
    return this.getAssessmentBundleById(assessment.id);
  },

  async getAssessmentBundleById(assessmentId: string): Promise<{
    assessment: AssessmentRecord;
    sections: SectionRecord[];
    questions: QuestionRecord[];
    organization: OrganizationRecord;
  } | null> {
    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      const [assessment, sections, questions] = await Promise.all([
        db.query.assessments.findFirst({
          where: eq(schema.assessments.id, assessmentId),
        }),
        db.query.assessmentSections.findMany({
          where: eq(schema.assessmentSections.assessmentId, assessmentId),
          orderBy: [asc(schema.assessmentSections.orderIndex)],
        }),
        db.query.questions.findMany({
          where: eq(schema.questions.assessmentId, assessmentId),
          orderBy: [asc(schema.questions.orderIndex)],
        }),
      ]);
      if (!assessment) return null;
      const org = (await this.getOrganizationById(assessment.organizationId)) ?? {
        id: assessment.organizationId,
        slug: "platform",
        name: "bacaaa",
        brandingJson: { primaryColor: "#0F766E" },
        plan: "enterprise",
        creditBalance: 0,
      };
      return {
        assessment: {
          ...assessment,
          createdAt: assessment.createdAt.toISOString(),
        },
        sections,
        questions,
        organization: org,
      };
    }

    const mem = getMemoryDb();
    const assessment = mem.assessments.get(assessmentId);
    if (!assessment) return null;
    const sections = Array.from(mem.sections.values())
      .filter((s) => s.assessmentId === assessmentId)
      .sort((a, b) => a.orderIndex - b.orderIndex);
    const questions = Array.from(mem.questions.values())
      .filter((q) => q.assessmentId === assessmentId)
      .sort((a, b) => a.orderIndex - b.orderIndex);
    const organization = mem.organizations.get(assessment.organizationId) ?? {
      id: "org_platform",
      slug: "platform",
      name: "bacaaa",
      brandingJson: { primaryColor: "#0F766E" },
      plan: "enterprise",
      creditBalance: 0,
    };
    return { assessment, sections, questions, organization };
  },

  async startOrResumeAttempt(input: {
    userId: string;
    assessmentId: string;
    organizationId?: string;
  }): Promise<{
    attempt: AttemptRecord;
    assessment: AssessmentRecord;
    sections: SectionRecord[];
    questions: ClientSafeQuestion[];
    savedAnswers: Record<string, AttemptAnswerRecord>;
    resumed: boolean;
  }> {
    const bundle = await this.getAssessmentBundleById(input.assessmentId);
    if (!bundle) {
      throw new ApiError(404, "NOT_FOUND", "Paket tes tidak ditemukan.");
    }

    const { assessment, sections, questions } = bundle;
    const now = new Date();
    const graceMs = 15_000;

    // Check active resumable attempt
    let existing: AttemptRecord | null = null;
    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      const row = await db.query.testAttempts.findFirst({
        where: and(
          eq(schema.testAttempts.userId, input.userId),
          eq(schema.testAttempts.assessmentId, assessment.id),
          eq(schema.testAttempts.status, "in_progress")
        ),
        orderBy: [desc(schema.testAttempts.startedAt)],
      });
      if (row && row.expiresAt.getTime() + graceMs > now.getTime()) {
        existing = {
          ...row,
          startedAt: row.startedAt.toISOString(),
          expiresAt: row.expiresAt.toISOString(),
          submittedAt: row.submittedAt?.toISOString() ?? null,
        };
      }
    } else {
      const mem = getMemoryDb();
      const found = Array.from(mem.attempts.values())
        .filter(
          (a) =>
            a.userId === input.userId &&
            a.assessmentId === assessment.id &&
            a.status === "in_progress"
        )
        .sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0];
      if (found && new Date(found.expiresAt).getTime() + graceMs > now.getTime()) {
        existing = found;
      }
    }

    if (existing) {
      const savedAnswers = await this.getAttemptAnswersMap(existing.id);
      return {
        attempt: existing,
        assessment,
        sections,
        questions: toClientSafeQuestions(questions),
        savedAnswers,
        resumed: true,
      };
    }

    const expiresAt = new Date(now.getTime() + assessment.durationSeconds * 1000);
    const attempt: AttemptRecord = {
      id: createId("att"),
      assessmentId: assessment.id,
      organizationId: input.organizationId ?? assessment.organizationId,
      userId: input.userId,
      status: "in_progress",
      startedAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      submittedAt: null,
      telemetry: {
        tabSwitchCount: 0,
        windowBlurCount: 0,
        fullscreenExitCount: 0,
        flaggedForReview: false,
        events: [],
      },
      assessmentVersion: assessment.version,
      submissionReason: null,
    };

    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      await db.insert(schema.testAttempts).values({
        id: attempt.id,
        assessmentId: attempt.assessmentId,
        organizationId: attempt.organizationId,
        userId: attempt.userId,
        status: attempt.status,
        startedAt: now,
        expiresAt,
        telemetry: attempt.telemetry,
        assessmentVersion: attempt.assessmentVersion,
      });
    } else {
      getMemoryDb().attempts.set(attempt.id, attempt);
    }

    await examRedis.setExamSession(
      {
        attemptId: attempt.id,
        userId: attempt.userId,
        assessmentId: attempt.assessmentId,
        startedAt: attempt.startedAt,
        expiresAt: attempt.expiresAt,
        graceSeconds: 15,
        strictTimer: assessment.behaviorConfig.strictTimer,
      },
      assessment.durationSeconds + 300
    );

    return {
      attempt,
      assessment,
      sections,
      questions: toClientSafeQuestions(questions),
      savedAnswers: {},
      resumed: false,
    };
  },

  async getAttemptById(attemptId: string): Promise<AttemptRecord | null> {
    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      const row = await db.query.testAttempts.findFirst({
        where: eq(schema.testAttempts.id, attemptId),
      });
      if (!row) return null;
      return {
        ...row,
        startedAt: row.startedAt.toISOString(),
        expiresAt: row.expiresAt.toISOString(),
        submittedAt: row.submittedAt?.toISOString() ?? null,
      };
    }
    return getMemoryDb().attempts.get(attemptId) ?? null;
  },

  async listUserAttempts(userId: string): Promise<
    Array<{
      attempt: AttemptRecord;
      assessment: AssessmentRecord;
      result: AttemptResultRecord | null;
    }>
  > {
    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      const rows = await db
        .select({
          attempt: schema.testAttempts,
          assessment: schema.assessments,
          result: schema.attemptResults,
        })
        .from(schema.testAttempts)
        .innerJoin(
          schema.assessments,
          eq(schema.testAttempts.assessmentId, schema.assessments.id)
        )
        .leftJoin(
          schema.attemptResults,
          eq(schema.attemptResults.attemptId, schema.testAttempts.id)
        )
        .where(eq(schema.testAttempts.userId, userId))
        .orderBy(desc(schema.testAttempts.startedAt))
        .limit(30);

      return rows.map((r) => ({
        attempt: {
          ...r.attempt,
          startedAt: r.attempt.startedAt.toISOString(),
          expiresAt: r.attempt.expiresAt.toISOString(),
          submittedAt: r.attempt.submittedAt?.toISOString() ?? null,
        },
        assessment: {
          ...r.assessment,
          createdAt: r.assessment.createdAt.toISOString(),
        },
        result: r.result
          ? {
              ...r.result,
              computedAt: r.result.computedAt.toISOString(),
            }
          : null,
      }));
    }

    const mem = getMemoryDb();
    return Array.from(mem.attempts.values())
      .filter((a) => a.userId === userId)
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
      .map((attempt) => {
        const assessment = mem.assessments.get(attempt.assessmentId)!;
        const result = mem.results.get(attempt.id) ?? null;
        return { attempt, assessment, result };
      })
      .filter((item) => Boolean(item.assessment));
  },

  async getAttemptAnswersMap(
    attemptId: string
  ): Promise<Record<string, AttemptAnswerRecord>> {
    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      const rows = await db.query.attemptAnswers.findMany({
        where: eq(schema.attemptAnswers.attemptId, attemptId),
      });
      const map: Record<string, AttemptAnswerRecord> = {};
      for (const r of rows) {
        map[r.questionId] = {
          ...r,
          updatedAt: r.updatedAt.toISOString(),
        };
      }
      return map;
    }

    const mem = getMemoryDb();
    const map: Record<string, AttemptAnswerRecord> = {};
    for (const ans of mem.answers.values()) {
      if (ans.attemptId === attemptId) {
        map[ans.questionId] = ans;
      }
    }
    return map;
  },

  async batchUpsertAnswers(
    attemptId: string,
    items: AnswerInputItem[]
  ): Promise<number> {
    const now = new Date();
    const nowIso = now.toISOString();

    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      for (const item of items) {
        await db
          .insert(schema.attemptAnswers)
          .values({
            id: createId("ans"),
            attemptId,
            questionId: item.questionId,
            response: item.response,
            isFlagged: item.isFlagged,
            timeSpentMs: item.timeSpentMs,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: [
              schema.attemptAnswers.attemptId,
              schema.attemptAnswers.questionId,
            ],
            set: {
              response: item.response,
              isFlagged: item.isFlagged,
              timeSpentMs: item.timeSpentMs,
              updatedAt: now,
            },
          });
      }
      return items.length;
    }

    const mem = getMemoryDb();
    for (const item of items) {
      const key = `${attemptId}::${item.questionId}`;
      const existing = mem.answers.get(key);
      mem.answers.set(key, {
        id: existing?.id ?? createId("ans"),
        attemptId,
        questionId: item.questionId,
        response: item.response,
        isFlagged: item.isFlagged,
        timeSpentMs: item.timeSpentMs,
        updatedAt: nowIso,
      });
    }
    return items.length;
  },

  async recordAttemptTelemetry(
    attemptId: string,
    event: "tab_switch" | "window_blur" | "fullscreen_exit",
    maxTabSwitches: number | null
  ): Promise<{
    tabSwitchCount: number;
    fullscreenExitCount: number;
    autoFlagged: boolean;
  }> {
    const attempt = await this.getAttemptById(attemptId);
    if (!attempt) {
      throw new ApiError(404, "NOT_FOUND", "Sesi ujian tidak ditemukan.");
    }

    const nextTelemetry = {
      ...attempt.telemetry,
      tabSwitchCount:
        attempt.telemetry.tabSwitchCount + (event === "tab_switch" ? 1 : 0),
      windowBlurCount:
        attempt.telemetry.windowBlurCount + (event === "window_blur" ? 1 : 0),
      fullscreenExitCount:
        attempt.telemetry.fullscreenExitCount +
        (event === "fullscreen_exit" ? 1 : 0),
      events: [
        ...attempt.telemetry.events.slice(-24),
        { event, occurredAt: new Date().toISOString() },
      ],
    };

    const autoFlagged =
      maxTabSwitches !== null && nextTelemetry.tabSwitchCount >= maxTabSwitches;
    nextTelemetry.flaggedForReview =
      attempt.telemetry.flaggedForReview || autoFlagged;

    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      await db
        .update(schema.testAttempts)
        .set({ telemetry: nextTelemetry })
        .where(eq(schema.testAttempts.id, attemptId));
    } else {
      attempt.telemetry = nextTelemetry;
      getMemoryDb().attempts.set(attemptId, attempt);
    }

    return {
      tabSwitchCount: nextTelemetry.tabSwitchCount,
      fullscreenExitCount: nextTelemetry.fullscreenExitCount,
      autoFlagged,
    };
  },

  async updateAttemptStatus(
    attemptId: string,
    status: AttemptRecord["status"],
    submissionReason?: string
  ): Promise<AttemptRecord> {
    const submittedAt =
      status === "submitted" || status === "scoring" || status === "completed"
        ? new Date()
        : null;

    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      const [updated] = await db
        .update(schema.testAttempts)
        .set({
          status,
          submittedAt: submittedAt ?? undefined,
          submissionReason: submissionReason ?? undefined,
        })
        .where(eq(schema.testAttempts.id, attemptId))
        .returning();

      if (!updated) {
        throw new ApiError(404, "NOT_FOUND", "Sesi ujian tidak ditemukan.");
      }

      return {
        ...updated,
        startedAt: updated.startedAt.toISOString(),
        expiresAt: updated.expiresAt.toISOString(),
        submittedAt: updated.submittedAt?.toISOString() ?? null,
      };
    }

    const mem = getMemoryDb();
    const existing = mem.attempts.get(attemptId);
    if (!existing) {
      throw new ApiError(404, "NOT_FOUND", "Sesi ujian tidak ditemukan.");
    }
    const updated: AttemptRecord = {
      ...existing,
      status,
      submittedAt: existing.submittedAt ?? submittedAt?.toISOString() ?? null,
      submissionReason: submissionReason ?? existing.submissionReason,
    };
    mem.attempts.set(attemptId, updated);
    return updated;
  },

  async saveAttemptResult(
    input: Omit<AttemptResultRecord, "id" | "computedAt">
  ): Promise<AttemptResultRecord> {
    const now = new Date();
    const record: AttemptResultRecord = {
      id: createId("res"),
      ...input,
      computedAt: now.toISOString(),
    };

    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      await db
        .insert(schema.attemptResults)
        .values({
          id: record.id,
          attemptId: record.attemptId,
          totalScore: record.totalScore,
          passed: record.passed,
          breakdown: record.breakdown,
          narrativeProfile: record.narrativeProfile,
          pdfStorageKey: record.pdfStorageKey,
          engineVersion: record.engineVersion,
          computedAt: now,
        })
        .onConflictDoUpdate({
          target: schema.attemptResults.attemptId,
          set: {
            totalScore: record.totalScore,
            passed: record.passed,
            breakdown: record.breakdown,
            narrativeProfile: record.narrativeProfile,
            pdfStorageKey: record.pdfStorageKey,
            engineVersion: record.engineVersion,
            computedAt: now,
          },
        });
      return record;
    }

    getMemoryDb().results.set(record.attemptId, record);
    return record;
  },

  async getAttemptResult(attemptId: string): Promise<AttemptResultRecord | null> {
    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      const row = await db.query.attemptResults.findFirst({
        where: eq(schema.attemptResults.attemptId, attemptId),
      });
      if (!row) return null;
      return {
        ...row,
        computedAt: row.computedAt.toISOString(),
      };
    }
    return getMemoryDb().results.get(attemptId) ?? null;
  },

  async hasEntitlement(
    userId: string,
    resourceType: "attempt_full_report" | "assessment_access",
    resourceId: string
  ): Promise<boolean> {
    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      const row = await db.query.entitlements.findFirst({
        where: and(
          eq(schema.entitlements.userId, userId),
          eq(schema.entitlements.resourceType, resourceType),
          eq(schema.entitlements.resourceId, resourceId)
        ),
      });
      return Boolean(row);
    }
    return getMemoryDb().entitlements.has(`${userId}::${resourceType}::${resourceId}`);
  },

  async grantEntitlement(input: {
    userId: string;
    organizationId: string;
    resourceType: "attempt_full_report" | "assessment_access";
    resourceId: string;
  }): Promise<EntitlementRecord> {
    const record: EntitlementRecord = {
      id: createId("ent"),
      ...input,
      grantedAt: new Date().toISOString(),
    };

    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      await db
        .insert(schema.entitlements)
        .values({
          id: record.id,
          userId: record.userId,
          organizationId: record.organizationId,
          resourceType: record.resourceType,
          resourceId: record.resourceId,
        })
        .onConflictDoNothing();
      return record;
    }

    getMemoryDb().entitlements.set(
      `${input.userId}::${input.resourceType}::${input.resourceId}`,
      record
    );
    return record;
  },

  async redeemAccessToken(userId: string, rawCode: string): Promise<{
    entitlement: EntitlementRecord;
    organization: OrganizationRecord;
    assessment: AssessmentRecord;
  }> {
    const code = rawCode.trim().toUpperCase();
    let tokenRecord: AccessTokenRecord | null = null;

    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      const row = await db.query.accessTokens.findFirst({
        where: eq(schema.accessTokens.code, code),
      });
      if (row) {
        tokenRecord = {
          ...row,
          expiresAt: row.expiresAt?.toISOString() ?? null,
          createdAt: row.createdAt.toISOString(),
        };
      }
    } else {
      tokenRecord = getMemoryDb().accessTokens.get(code) ?? null;
    }

    if (!tokenRecord) {
      throw new ApiError(404, "NOT_FOUND", "Kode akses tidak ditemukan.");
    }
    if (tokenRecord.expiresAt && new Date(tokenRecord.expiresAt) < new Date()) {
      throw new ApiError(410, "ATTEMPT_EXPIRED", "Kode akses sudah kedaluwarsa.");
    }
    if (tokenRecord.usedCount >= tokenRecord.maxUses) {
      throw new ApiError(
        409,
        "CONFLICT",
        "Kuota penggunaan kode akses ini telah habis."
      );
    }

    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      await db
        .update(schema.accessTokens)
        .set({ usedCount: sql`${schema.accessTokens.usedCount} + 1` })
        .where(eq(schema.accessTokens.id, tokenRecord.id));
    } else {
      tokenRecord.usedCount += 1;
      getMemoryDb().accessTokens.set(code, tokenRecord);
    }

    const entitlement = await this.grantEntitlement({
      userId,
      organizationId: tokenRecord.organizationId,
      resourceType: "assessment_access",
      resourceId: tokenRecord.assessmentId,
    });

    const bundle = await this.getAssessmentBundleById(tokenRecord.assessmentId);
    const org = await this.getOrganizationById(tokenRecord.organizationId);
    if (!bundle || !org) {
      throw new ApiError(404, "NOT_FOUND", "Tes atau organisasi terkait tidak ditemukan.");
    }

    return {
      entitlement,
      organization: org,
      assessment: bundle.assessment,
    };
  },

  async createAssessment(
    input: Omit<AssessmentRecord, "id" | "version" | "createdAt">
  ): Promise<AssessmentRecord> {
    const id = createId("asm");
    const now = new Date();
    const record: AssessmentRecord = {
      ...input,
      id,
      version: 1,
      createdAt: now.toISOString(),
    };

    const defaultSectionId = createId("sec");
    const defaultSectionCode =
      input.category === "cpns"
        ? "TWK"
        : input.category === "kids"
          ? "UTAMA"
          : "MAIN";

    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      await db.insert(schema.assessments).values({
        ...record,
        createdAt: now,
        updatedAt: now,
      });
      await db.insert(schema.assessmentSections).values({
        id: defaultSectionId,
        assessmentId: id,
        code: defaultSectionCode,
        title: "Bagian Utama",
        orderIndex: 1,
      });
      return record;
    }

    const mem = getMemoryDb();
    const duplicate = Array.from(mem.assessments.values()).some(
      (a) => a.slug === input.slug
    );
    if (duplicate) {
      throw new ApiError(409, "CONFLICT", "Slug asesmen sudah digunakan.");
    }
    mem.assessments.set(id, record);
    mem.sections.set(defaultSectionId, {
      id: defaultSectionId,
      assessmentId: id,
      code: defaultSectionCode,
      title: "Bagian Utama",
      instructions: null,
      orderIndex: 1,
      durationSeconds: null,
      passingThreshold: null,
    });
    return record;
  },

  async updateAssessment(
    assessmentId: string,
    patch: Partial<
      Pick<
        AssessmentRecord,
        | "title"
        | "description"
        | "status"
        | "isPublic"
        | "uiTheme"
        | "durationSeconds"
        | "priceIdr"
        | "reportPriceIdr"
        | "behaviorConfig"
      >
    >
  ): Promise<AssessmentRecord> {
    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      const [updated] = await db
        .update(schema.assessments)
        .set({ ...patch, updatedAt: new Date() })
        .where(eq(schema.assessments.id, assessmentId))
        .returning();
      if (!updated) {
        throw new ApiError(404, "NOT_FOUND", "Asesmen tidak ditemukan.");
      }
      return { ...updated, createdAt: updated.createdAt.toISOString() };
    }

    const mem = getMemoryDb();
    const existing = mem.assessments.get(assessmentId);
    if (!existing) {
      throw new ApiError(404, "NOT_FOUND", "Asesmen tidak ditemukan.");
    }
    const updated = { ...existing, ...patch };
    mem.assessments.set(assessmentId, updated);
    return updated;
  },

  async bulkImportQuestions(
    assessmentId: string,
    items: Array<{
      sectionCode: string;
      orderIndex: number;
      interactionType: QuestionRecord["interactionType"];
      payload: QuestionRecord["payload"];
      answerKey: QuestionRecord["answerKey"];
      explanationMd?: string | null;
    }>,
    replaceExisting: boolean
  ): Promise<{ importedCount: number; assessmentVersion: number }> {
    const bundle = await this.getAssessmentBundleById(assessmentId);
    if (!bundle) {
      throw new ApiError(404, "NOT_FOUND", "Asesmen tidak ditemukan.");
    }

    const sectionByCode = new Map(bundle.sections.map((s) => [s.code, s]));

    const ensureSection = async (code: string): Promise<string> => {
      const found = sectionByCode.get(code);
      if (found) return found.id;
      const newSection: SectionRecord = {
        id: createId("sec"),
        assessmentId,
        code,
        title: code,
        instructions: null,
        orderIndex: sectionByCode.size + 1,
        durationSeconds: null,
        passingThreshold: null,
      };
      if (runtimeFlags.hasDatabase) {
        const db = getDb();
        await db.insert(schema.assessmentSections).values(newSection);
      } else {
        getMemoryDb().sections.set(newSection.id, newSection);
      }
      sectionByCode.set(code, newSection);
      return newSection.id;
    };

    const nextVersion = bundle.assessment.version + 1;

    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      if (replaceExisting) {
        await db
          .delete(schema.questions)
          .where(eq(schema.questions.assessmentId, assessmentId));
      }
      for (const item of items) {
        const sectionId = await ensureSection(item.sectionCode);
        await db.insert(schema.questions).values({
          id: createId("q"),
          assessmentId,
          sectionId,
          orderIndex: item.orderIndex,
          interactionType: item.interactionType,
          payload: item.payload,
          answerKey: item.answerKey,
          explanationMd: item.explanationMd ?? null,
        });
      }
      await db
        .update(schema.assessments)
        .set({ version: nextVersion, updatedAt: new Date() })
        .where(eq(schema.assessments.id, assessmentId));
      return { importedCount: items.length, assessmentVersion: nextVersion };
    }

    const mem = getMemoryDb();
    if (replaceExisting) {
      for (const [qId, q] of mem.questions.entries()) {
        if (q.assessmentId === assessmentId) {
          mem.questions.delete(qId);
        }
      }
    }
    for (const item of items) {
      const sectionId = await ensureSection(item.sectionCode);
      const q: QuestionRecord = {
        id: createId("q"),
        assessmentId,
        sectionId,
        orderIndex: item.orderIndex,
        interactionType: item.interactionType,
        payload: item.payload,
        answerKey: item.answerKey,
        explanationMd: item.explanationMd ?? null,
      };
      mem.questions.set(q.id, q);
    }
    bundle.assessment.version = nextVersion;
    mem.assessments.set(assessmentId, bundle.assessment);
    return { importedCount: items.length, assessmentVersion: nextVersion };
  },

  async createCohortTokens(input: {
    organizationId: string;
    assessmentId: string;
    prefix: string;
    quantity: number;
    maxUsesPerCode: number;
    expiresAt: string | null;
  }): Promise<{
    tokens: AccessTokenRecord[];
    creditBalanceRemaining: number;
  }> {
    const requiredCredits = input.quantity * input.maxUsesPerCode;
    const org = await this.getOrganizationById(input.organizationId);
    if (!org) {
      throw new ApiError(404, "NOT_FOUND", "Organisasi tidak ditemukan.");
    }
    if (org.creditBalance < requiredCredits) {
      throw new ApiError(
        402,
        "INSUFFICIENT_CREDITS",
        `Saldo kredit organisasi (${org.creditBalance}) tidak mencukupi untuk alokasi ${requiredCredits} kursi peserta.`
      );
    }

    const now = new Date();
    const nextBalance = org.creditBalance - requiredCredits;
    const createdTokens: AccessTokenRecord[] = [];

    for (let i = 0; i < input.quantity; i++) {
      createdTokens.push({
        id: createId("tok"),
        organizationId: input.organizationId,
        assessmentId: input.assessmentId,
        code: generateAccessCode(input.prefix),
        maxUses: input.maxUsesPerCode,
        usedCount: 0,
        expiresAt: input.expiresAt,
        createdAt: now.toISOString(),
      });
    }

    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      await db
        .update(schema.organizations)
        .set({ creditBalance: nextBalance, updatedAt: now })
        .where(eq(schema.organizations.id, input.organizationId));

      for (const tok of createdTokens) {
        await db.insert(schema.accessTokens).values({
          id: tok.id,
          organizationId: tok.organizationId,
          assessmentId: tok.assessmentId,
          code: tok.code,
          maxUses: tok.maxUses,
          usedCount: 0,
          expiresAt: tok.expiresAt ? new Date(tok.expiresAt) : null,
        });
      }

      await db.insert(schema.creditLedger).values({
        id: createId("led"),
        organizationId: input.organizationId,
        delta: -requiredCredits,
        balanceAfter: nextBalance,
        reason: "cohort_token_allocation",
        referenceId: createdTokens[0]?.id ?? null,
      });

      return { tokens: createdTokens, creditBalanceRemaining: nextBalance };
    }

    const mem = getMemoryDb();
    org.creditBalance = nextBalance;
    mem.organizations.set(org.id, org);
    for (const tok of createdTokens) {
      mem.accessTokens.set(tok.code, tok);
    }
    mem.creditLedger.unshift({
      id: createId("led"),
      organizationId: input.organizationId,
      delta: -requiredCredits,
      balanceAfter: nextBalance,
      reason: "cohort_token_allocation",
      referenceId: createdTokens[0]?.id ?? null,
      createdAt: now.toISOString(),
    });

    return { tokens: createdTokens, creditBalanceRemaining: nextBalance };
  },

  async getOrgCreditsAndTokens(organizationId: string): Promise<{
    organization: OrganizationRecord;
    ledger: CreditLedgerRecord[];
    tokens: AccessTokenRecord[];
  }> {
    const org = await this.getOrganizationById(organizationId);
    if (!org) {
      throw new ApiError(404, "NOT_FOUND", "Organisasi tidak ditemukan.");
    }

    if (runtimeFlags.hasDatabase) {
      const db = getDb();
      const [ledgerRows, tokenRows] = await Promise.all([
        db.query.creditLedger.findMany({
          where: eq(schema.creditLedger.organizationId, organizationId),
          orderBy: [desc(schema.creditLedger.createdAt)],
          limit: 30,
        }),
        db.query.accessTokens.findMany({
          where: eq(schema.accessTokens.organizationId, organizationId),
          orderBy: [desc(schema.accessTokens.createdAt)],
          limit: 30,
        }),
      ]);

      return {
        organization: org,
        ledger: ledgerRows.map((l) => ({
          ...l,
          createdAt: l.createdAt.toISOString(),
        })),
        tokens: tokenRows.map((t) => ({
          ...t,
          expiresAt: t.expiresAt?.toISOString() ?? null,
          createdAt: t.createdAt.toISOString(),
        })),
      };
    }

    const mem = getMemoryDb();
    return {
      organization: org,
      ledger: mem.creditLedger.filter((l) => l.organizationId === organizationId),
      tokens: Array.from(mem.accessTokens.values()).filter(
        (t) => t.organizationId === organizationId
      ),
    };
  },
};
