import { NextRequest } from "next/server";
import { BatchSyncAnswersSchema } from "@/engine/schemas";
import { ApiError, apiError, apiOk } from "@/lib/api-response";
import { examRedis } from "@/lib/redis";
import { requireSession } from "@/lib/session";
import { store } from "@/server/store/repository";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  try {
    const user = await requireSession();
    const { attemptId } = await context.params;

    const rate = await examRedis.checkRateLimit(`sync:${attemptId}`, 120, 60_000);
    if (!rate.allowed) {
      throw new ApiError(429, "RATE_LIMITED", "Sinkronisasi terlalu cepat. Menunggu interval berikutnya.");
    }

    const attempt = await store.getAttemptById(attemptId);
    if (!attempt) {
      throw new ApiError(404, "NOT_FOUND", "Sesi ujian tidak ditemukan.");
    }
    if (attempt.userId !== user.id) {
      throw new ApiError(403, "FORBIDDEN", "Tidak berhak memperbarui sesi ujian ini.");
    }
    if (attempt.status !== "in_progress") {
      throw new ApiError(
        409,
        "ATTEMPT_ALREADY_SUBMITTED",
        "Sesi ujian sudah ditutup dan tidak dapat diubah lagi."
      );
    }

    // Server-side timer authority (Redis first, PostgreSQL fallback) + 15s grace
    const cachedSession = await examRedis.getExamSession(attemptId);
    const expiresAtMs = new Date(
      cachedSession?.expiresAt ?? attempt.expiresAt
    ).getTime();
    const graceMs = (cachedSession?.graceSeconds ?? 15) * 1000;
    const strictTimer = cachedSession?.strictTimer ?? true;

    if (strictTimer && Date.now() > expiresAtMs + graceMs) {
      throw new ApiError(
        410,
        "ATTEMPT_EXPIRED",
        "Sesi ujian telah melewati batas waktu server (+15 detik toleransi jaringan)."
      );
    }

    const body = BatchSyncAnswersSchema.parse(await req.json());
    const syncedCount = await store.batchUpsertAnswers(attemptId, body.answers);
    const remainingSeconds = Math.max(
      0,
      Math.floor((expiresAtMs - Date.now()) / 1000)
    );

    return apiOk({
      syncedCount,
      remainingSeconds,
    });
  } catch (err) {
    return apiError(err);
  }
}
