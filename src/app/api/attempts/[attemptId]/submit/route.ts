import { NextRequest } from "next/server";
import { SubmitAttemptSchema } from "@/engine/schemas";
import { ApiError, apiError, apiOk } from "@/lib/api-response";
import { runtimeFlags } from "@/lib/env";
import { inngest } from "@/lib/inngest";
import { examRedis } from "@/lib/redis";
import { requireSession } from "@/lib/session";
import { processAttemptScoringPipeline } from "@/server/services/finalize-attempt";
import { store } from "@/server/store/repository";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  const { attemptId } = await context.params;

  try {
    const user = await requireSession();
    const attempt = await store.getAttemptById(attemptId);
    if (!attempt) {
      throw new ApiError(404, "NOT_FOUND", "Sesi ujian tidak ditemukan.");
    }
    if (attempt.userId !== user.id) {
      throw new ApiError(403, "FORBIDDEN", "Tidak berhak menyelesaikan sesi ujian ini.");
    }

    if (attempt.status === "completed" || attempt.status === "scoring") {
      return apiOk({
        attemptId,
        status: attempt.status,
        submittedAt: attempt.submittedAt,
        resultUrl: `/results/${attemptId}`,
        pdfStatus: "ready",
      });
    }

    const lockAcquired = await examRedis.acquireSubmitLock(attemptId, 30);
    if (!lockAcquired) {
      throw new ApiError(
        409,
        "ATTEMPT_ALREADY_SUBMITTED",
        "Pengiriman jawaban sedang diproses."
      );
    }

    try {
      const body = SubmitAttemptSchema.parse(await req.json().catch(() => ({})));

      if (body.finalAnswers && body.finalAnswers.length > 0) {
        const expiresAtMs = new Date(attempt.expiresAt).getTime();
        const withinGrace = Date.now() <= expiresAtMs + 15_000;
        if (withinGrace || body.submissionReason === "timer_expired") {
          await store.batchUpsertAnswers(attemptId, body.finalAnswers);
        }
      }

      const updated = await store.updateAttemptStatus(
        attemptId,
        "scoring",
        body.submissionReason
      );

      // Run fast-path scoring immediately so user gets instant feedback,
      // and dispatch Inngest durable event when Inngest is configured for async PDF/R2/email.
      const result = await processAttemptScoringPipeline(attemptId, {
        generatePdf: !runtimeFlags.hasInngest,
      });

      if (runtimeFlags.hasInngest) {
        await inngest.send({
          name: "attempt/submitted",
          data: { attemptId },
        });
      }

      return apiOk({
        attemptId,
        status: "completed",
        submittedAt: updated.submittedAt ?? new Date().toISOString(),
        totalScore: result.totalScore,
        passed: result.passed,
        resultUrl: `/results/${attemptId}`,
        pdfStatus: runtimeFlags.hasInngest ? "generating" : "ready",
      });
    } finally {
      await examRedis.releaseSubmitLock(attemptId);
    }
  } catch (err) {
    return apiError(err);
  }
}
