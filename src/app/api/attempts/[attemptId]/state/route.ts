import { NextRequest } from "next/server";
import { ApiError, apiError, apiOk } from "@/lib/api-response";
import { requireSession } from "@/lib/session";
import { store, toClientSafeQuestions } from "@/server/store/repository";

export async function GET(
  _req: NextRequest,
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
      throw new ApiError(403, "FORBIDDEN", "Anda tidak memiliki akses ke sesi ujian ini.");
    }

    const bundle = await store.getAssessmentBundleById(attempt.assessmentId);
    if (!bundle) {
      throw new ApiError(404, "NOT_FOUND", "Paket asesmen tidak ditemukan.");
    }

    const savedAnswers = await store.getAttemptAnswersMap(attemptId);
    const remainingSeconds = Math.max(
      0,
      Math.floor((new Date(attempt.expiresAt).getTime() - Date.now()) / 1000)
    );

    return apiOk({
      attemptId: attempt.id,
      assessmentId: bundle.assessment.id,
      assessmentSlug: bundle.assessment.slug,
      title: bundle.assessment.title,
      category: bundle.assessment.category,
      uiTheme: bundle.assessment.uiTheme,
      behaviorConfig: bundle.assessment.behaviorConfig,
      organization: {
        id: bundle.organization.id,
        name: bundle.organization.name,
        branding: bundle.organization.brandingJson,
      },
      status: attempt.status,
      startedAt: attempt.startedAt,
      expiresAt: attempt.expiresAt,
      graceSeconds: 15,
      remainingSeconds,
      sections: bundle.sections,
      questions: toClientSafeQuestions(bundle.questions),
      savedAnswers,
      telemetry: {
        tabSwitchCount: attempt.telemetry.tabSwitchCount,
        fullscreenExitCount: attempt.telemetry.fullscreenExitCount,
      },
    });
  } catch (err) {
    return apiError(err);
  }
}
