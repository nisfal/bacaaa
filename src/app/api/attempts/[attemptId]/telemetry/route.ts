import { NextRequest } from "next/server";
import { TelemetryEventSchema } from "@/engine/schemas";
import { ApiError, apiError, apiOk } from "@/lib/api-response";
import { requireSession } from "@/lib/session";
import { store } from "@/server/store/repository";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  try {
    const user = await requireSession();
    const { attemptId } = await context.params;
    const attempt = await store.getAttemptById(attemptId);
    if (!attempt) {
      throw new ApiError(404, "NOT_FOUND", "Sesi ujian tidak ditemukan.");
    }
    if (attempt.userId !== user.id) {
      throw new ApiError(403, "FORBIDDEN", "Tidak berhak mengakses sesi ini.");
    }

    const bundle = await store.getAssessmentBundleById(attempt.assessmentId);
    const maxTabSwitches = bundle?.assessment.behaviorConfig.maxTabSwitches ?? null;

    const body = TelemetryEventSchema.parse(await req.json());
    const stats = await store.recordAttemptTelemetry(
      attemptId,
      body.event,
      maxTabSwitches
    );

    return apiOk({
      tabSwitchCount: stats.tabSwitchCount,
      fullscreenExitCount: stats.fullscreenExitCount,
      maxTabSwitches,
      warningTriggered:
        maxTabSwitches !== null && stats.tabSwitchCount > 0,
      autoFlagged: stats.autoFlagged,
    });
  } catch (err) {
    return apiError(err);
  }
}
