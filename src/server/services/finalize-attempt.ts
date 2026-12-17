import type { AnswerResponse } from "@/engine/schemas";
import { evaluateAssessmentAttempt } from "@/engine/scoring/registry";
import { renderAssessmentPdfBuffer } from "@/features/reporting/pdf/AssessmentReportPdf";
import { ApiError } from "@/lib/api-response";
import { r2Storage } from "@/lib/r2";
import { examRedis } from "@/lib/redis";
import { store } from "@/server/store/repository";
import type { AttemptResultRecord } from "@/server/store/types";

export async function processAttemptScoringPipeline(
  attemptId: string,
  options?: { generatePdf?: boolean }
): Promise<AttemptResultRecord> {
  const attempt = await store.getAttemptById(attemptId);
  if (!attempt) {
    throw new ApiError(404, "NOT_FOUND", "Sesi ujian tidak ditemukan.");
  }

  const bundle = await store.getAssessmentBundleById(attempt.assessmentId);
  if (!bundle) {
    throw new ApiError(404, "NOT_FOUND", "Paket asesmen tidak ditemukan.");
  }

  const savedAnswers = await store.getAttemptAnswersMap(attemptId);
  const answerResponses: Record<string, AnswerResponse> = {};
  for (const [qId, record] of Object.entries(savedAnswers)) {
    answerResponses[qId] = record.response;
  }

  const evaluated = evaluateAssessmentAttempt({
    strategy: bundle.assessment.scoringStrategy,
    sections: bundle.sections.map((s) => ({
      id: s.id,
      code: s.code,
      title: s.title,
      passingThreshold: s.passingThreshold,
    })),
    questions: bundle.questions.map((q) => ({
      id: q.id,
      sectionId: q.sectionId,
      interactionType: q.interactionType,
      answerKey: q.answerKey,
    })),
    answers: answerResponses,
    config: bundle.assessment.scoringConfig,
  });

  let pdfStorageKey: string | null = null;
  const preliminaryResult = await store.saveAttemptResult({
    attemptId,
    totalScore: evaluated.totalScore,
    passed: evaluated.passed,
    breakdown: evaluated.breakdown,
    narrativeProfile: evaluated.narrativeProfile,
    pdfStorageKey: null,
    engineVersion: evaluated.engineVersion,
  });

  if (options?.generatePdf && r2Storage.isConfigured()) {
    const user = await store.getUserById(attempt.userId);
    const pdfBuffer = await renderAssessmentPdfBuffer({
      participantName: user?.name ?? "Peserta",
      organization: bundle.organization,
      assessment: bundle.assessment,
      attempt,
      result: preliminaryResult,
    });
    const uploaded = await r2Storage.uploadPrivatePdf(
      `reports/${attempt.organizationId}/${attempt.id}.pdf`,
      pdfBuffer
    );
    pdfStorageKey = uploaded.storageKey;
  }

  const finalResult = pdfStorageKey
    ? await store.saveAttemptResult({
        attemptId,
        totalScore: evaluated.totalScore,
        passed: evaluated.passed,
        breakdown: evaluated.breakdown,
        narrativeProfile: evaluated.narrativeProfile,
        pdfStorageKey,
        engineVersion: evaluated.engineVersion,
      })
    : preliminaryResult;

  await store.updateAttemptStatus(attemptId, "completed");

  // Update live leaderboard in Upstash Redis when numeric score exists
  if (evaluated.totalScore !== null) {
    const user = await store.getUserById(attempt.userId);
    const startedMs = new Date(attempt.startedAt).getTime();
    const submittedMs = attempt.submittedAt
      ? new Date(attempt.submittedAt).getTime()
      : Date.now();
    const durationSeconds = Math.max(1, Math.round((submittedMs - startedMs) / 1000));

    await examRedis.recordLeaderboardScore(
      bundle.assessment.slug,
      attempt.userId,
      evaluated.totalScore,
      {
        displayName: user?.name ?? "Peserta",
        passed: evaluated.passed,
        durationSeconds,
      }
    );

    if (attempt.organizationId !== "org_platform") {
      await examRedis.recordLeaderboardScore(
        `${attempt.organizationId}:${bundle.assessment.slug}`,
        attempt.userId,
        evaluated.totalScore,
        {
          displayName: user?.name ?? "Peserta",
          passed: evaluated.passed,
          durationSeconds,
        }
      );
    }
  }

  await examRedis.deleteExamSession(attemptId);
  return finalResult;
}
