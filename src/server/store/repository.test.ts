import { describe, expect, it } from "vitest";
import { renderAssessmentPdfBuffer } from "@/features/reporting/pdf/AssessmentReportPdf";
import { examRedis } from "@/lib/redis";
import { processAttemptScoringPipeline } from "@/server/services/finalize-attempt";
import { store, toClientSafeQuestions } from "./repository";

describe("Assessment Repository, Security Isolation & Full Pipeline", () => {
  it("strips answerKey and explanationMd from client-safe questions", async () => {
    const bundle = await store.getAssessmentBundleById("asm_cpns_skd_2026");
    expect(bundle).not.toBeNull();
    const safe = toClientSafeQuestions(bundle!.questions);
    expect(safe.length).toBeGreaterThan(0);

    for (const q of safe) {
      expect("answerKey" in q).toBe(false);
      expect("explanationMd" in q).toBe(false);
      expect(q.payload.prompt.length).toBeGreaterThan(0);
    }
  });

  it("executes start -> idempotent batch sync -> scoring -> leaderboard -> real PDF binary", async () => {
    const started = await store.startOrResumeAttempt({
      userId: "usr_raka_pratama",
      assessmentId: "asm_cpns_skd_2026",
    });

    // Idempotent batch sync called twice with same questionIds
    const batch = [
      {
        questionId: "q_twk_001",
        response: { type: "single_choice" as const, optionId: "c" },
        isFlagged: false,
        timeSpentMs: 12000,
      },
      {
        questionId: "q_tkp_001",
        response: { type: "weighted_choice" as const, optionId: "a" },
        isFlagged: true,
        timeSpentMs: 9000,
      },
    ];
    await store.batchUpsertAnswers(started.attempt.id, batch);
    await store.batchUpsertAnswers(started.attempt.id, batch);

    const saved = await store.getAttemptAnswersMap(started.attempt.id);
    expect(Object.keys(saved)).toHaveLength(2);

    const result = await processAttemptScoringPipeline(started.attempt.id);
    expect(result.totalScore).toBe(10); // 5 (TWK) + 5 (TKP)
    expect(result.passed).toBe(false);

    // Leaderboard updated in Redis/memory
    const board = await examRedis.getLeaderboard(
      "tryout-cpns-skd-nasional-batch-1",
      20,
      "usr_raka_pratama"
    );
    expect(board.myRank).not.toBeNull();

    // Real PDF generation starts with %PDF-
    const bundle = await store.getAssessmentBundleById("asm_cpns_skd_2026");
    const pdfBuffer = await renderAssessmentPdfBuffer({
      participantName: "Raka Pratama",
      organization: bundle!.organization,
      assessment: bundle!.assessment,
      attempt: started.attempt,
      result,
    });
    expect(pdfBuffer.subarray(0, 5).toString("utf8")).toBe("%PDF-");
  });

  it("atomically debits B2B credits, creates cohort token, and redeems entitlement", async () => {
    const before = await store.getOrgCreditsAndTokens("org_bimbel_nusantara");
    const initialBalance = before.organization.creditBalance;

    const created = await store.createCohortTokens({
      organizationId: "org_bimbel_nusantara",
      assessmentId: "asm_disc_v1",
      prefix: "TEST-HRD",
      quantity: 1,
      maxUsesPerCode: 10,
      expiresAt: null,
    });

    expect(created.creditBalanceRemaining).toBe(initialBalance - 10);
    expect(created.tokens).toHaveLength(1);

    const redeemed = await store.redeemAccessToken(
      "usr_sari_wulandari",
      created.tokens[0]!.code
    );
    expect(redeemed.organization.id).toBe("org_bimbel_nusantara");
    expect(redeemed.assessment.id).toBe("asm_disc_v1");

    const entitled = await store.hasEntitlement(
      "usr_sari_wulandari",
      "assessment_access",
      "asm_disc_v1"
    );
    expect(entitled).toBe(true);
  });
});
