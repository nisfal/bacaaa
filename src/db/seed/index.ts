import { getDb, schema } from "@/db";
import {
  SEED_ACCESS_TOKENS,
  SEED_ASSESSMENTS,
  SEED_MEMBERSHIPS,
  SEED_ORGANIZATIONS,
  SEED_QUESTIONS,
  SEED_SECTIONS,
  SEED_USERS,
} from "./data";

async function seed() {
  const db = getDb();
  console.log("Seeding Neon PostgreSQL database...");

  for (const org of SEED_ORGANIZATIONS) {
    await db
      .insert(schema.organizations)
      .values(org)
      .onConflictDoNothing({ target: schema.organizations.id });
  }

  for (const user of SEED_USERS) {
    await db
      .insert(schema.users)
      .values({
        ...user,
        emailVerified: true,
      })
      .onConflictDoNothing({ target: schema.users.id });
  }

  for (const member of SEED_MEMBERSHIPS) {
    await db
      .insert(schema.organizationMembers)
      .values(member)
      .onConflictDoNothing({ target: schema.organizationMembers.id });
  }

  for (const assessment of SEED_ASSESSMENTS) {
    await db
      .insert(schema.assessments)
      .values(assessment)
      .onConflictDoNothing({ target: schema.assessments.id });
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
      .values(question)
      .onConflictDoNothing({ target: schema.questions.id });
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
    `Seed complete: ${SEED_ASSESSMENTS.length} assessments, ${SEED_QUESTIONS.length} questions.`
  );
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
