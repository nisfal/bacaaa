import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getCliBetterAuth } from "@/lib/auth";
import {
  SEED_ACCESS_TOKENS,
  SEED_ASSESSMENTS,
  SEED_ORGANIZATIONS,
  SEED_QUESTIONS,
  SEED_SECTIONS,
  SEED_USERS,
} from "./data";

async function ensureAuthUser(seedUser: {
  id: string;
  name: string;
  email: string;
  globalRole: string;
}): Promise<string> {
  const db = getDb();
  const existing = await db.query.users.findFirst({
    where: eq(schema.users.email, seedUser.email),
  });
  if (existing) {
    return existing.id;
  }

  const auth = getCliBetterAuth();
  if (auth) {
    try {
      const created = await auth.api.signUpEmail({
        body: {
          name: seedUser.name,
          email: seedUser.email,
          password: "PasswordKuat123!",
        },
      });
      if (created?.user?.id) {
        await db
          .update(schema.users)
          .set({ globalRole: seedUser.globalRole, emailVerified: true })
          .where(eq(schema.users.id, created.user.id));
        return created.user.id;
      }
    } catch {
      const retry = await db.query.users.findFirst({
        where: eq(schema.users.email, seedUser.email),
      });
      if (retry) return retry.id;
    }
  }

  await db
    .insert(schema.users)
    .values({
      ...seedUser,
      emailVerified: true,
    })
    .onConflictDoNothing({ target: schema.users.id });
  return seedUser.id;
}

async function seed() {
  const db = getDb();
  console.log("Seeding Neon PostgreSQL database for bacaaa...");

  for (const org of SEED_ORGANIZATIONS) {
    await db
      .insert(schema.organizations)
      .values({
        ...org,
        metadata: JSON.stringify({ branding: org.brandingJson }),
      })
      .onConflictDoUpdate({
        target: schema.organizations.id,
        set: {
          name: org.name,
          brandingJson: org.brandingJson,
          metadata: JSON.stringify({ branding: org.brandingJson }),
        },
      });
  }

  const userIdMap = new Map<string, string>();
  for (const user of SEED_USERS) {
    const realId = await ensureAuthUser(user);
    userIdMap.set(user.id, realId);
  }

  const rakaId = userIdMap.get("usr_raka_pratama")!;
  const sariId = userIdMap.get("usr_sari_wulandari")!;

  const memberships = [
    {
      id: "mem_raka_platform",
      organizationId: "org_platform",
      userId: rakaId,
      role: "owner",
    },
    {
      id: "mem_raka_bimbel",
      organizationId: "org_bimbel_nusantara",
      userId: rakaId,
      role: "owner",
    },
    {
      id: "mem_sari_platform",
      organizationId: "org_platform",
      userId: sariId,
      role: "psychologist",
    },
  ];

  for (const member of memberships) {
    await db
      .insert(schema.organizationMembers)
      .values(member)
      .onConflictDoNothing();
  }

  for (const assessment of SEED_ASSESSMENTS) {
    await db
      .insert(schema.assessments)
      .values(assessment)
      .onConflictDoUpdate({
        target: schema.assessments.id,
        set: {
          title: assessment.title,
          description: assessment.description,
          status: assessment.status,
          isPublic: assessment.isPublic,
        },
      });
  }

  for (const section of SEED_SECTIONS) {
    await db
      .insert(schema.assessmentSections)
      .values(section)
      .onConflictDoNothing({ target: schema.assessmentSections.id });
  }

  for (const question of SEED_QUESTIONS) {
    await db
      .insert(schema.questions)
      .values({
        ...question,
        metadata: question.metadata ?? {},
      })
      .onConflictDoUpdate({
        target: schema.questions.id,
        set: {
          payload: question.payload,
          answerKey: question.answerKey,
          explanationMd: question.explanationMd,
          metadata: question.metadata ?? {},
        },
      });
  }

  for (const token of SEED_ACCESS_TOKENS) {
    await db
      .insert(schema.accessTokens)
      .values({
        ...token,
        expiresAt: new Date(token.expiresAt),
      })
      .onConflictDoNothing({ target: schema.accessTokens.id });
  }

  await db
    .insert(schema.creditLedger)
    .values({
      id: "led_seed_bimbel_01",
      organizationId: "org_bimbel_nusantara",
      delta: 500,
      balanceAfter: 500,
      reason: "initial_b2b_credit_allocation",
      referenceId: "seed",
    })
    .onConflictDoNothing({ target: schema.creditLedger.id });

  console.log(
    `Seed complete: ${SEED_ASSESSMENTS.length} assessments, ${SEED_QUESTIONS.length} questions, demo login ready (raka@bacaaa.id / PasswordKuat123!).`
  );
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
