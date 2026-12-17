import { NextRequest } from "next/server";
import { ApiError, apiError, apiOk } from "@/lib/api-response";
import { examRedis } from "@/lib/redis";
import { requireSession } from "@/lib/session";
import { store } from "@/server/store/repository";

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

    const isOwner = attempt.userId === user.id;
    const orgRole = await store.getMembershipRole(attempt.organizationId, user.id);
    const isOrgAdmin =
      orgRole === "owner" || orgRole === "psychologist" || orgRole === "proctor";

    if (!isOwner && !isOrgAdmin) {
      throw new ApiError(403, "FORBIDDEN", "Tidak berhak melihat hasil ujian ini.");
    }

    const [bundle, result, savedAnswers] = await Promise.all([
      store.getAssessmentBundleById(attempt.assessmentId),
      store.getAttemptResult(attemptId),
      store.getAttemptAnswersMap(attemptId),
    ]);

    if (!bundle) {
      throw new ApiError(404, "NOT_FOUND", "Asesmen terkait tidak ditemukan.");
    }

    const isFreeReport = bundle.assessment.reportPriceIdr <= 0;
    const entitled =
      isFreeReport ||
      isOrgAdmin ||
      (await store.hasEntitlement(user.id, "attempt_full_report", attemptId));

    let rank: {
      nationalRank: number;
      totalParticipants: number;
      percentile: number;
    } | null = null;

    if (result?.totalScore !== null && result?.totalScore !== undefined) {
      const board = await examRedis.getLeaderboard(
        bundle.assessment.slug,
        10,
        attempt.userId
      );
      if (board.myRank && board.totalParticipants > 0) {
        const percentile = Number(
          (
            ((board.totalParticipants - board.myRank.rank + 1) /
              board.totalParticipants) *
            100
          ).toFixed(1)
        );
        rank = {
          nationalRank: board.myRank.rank,
          totalParticipants: board.totalParticipants,
          percentile,
        };
      }
    }

    const explanations = entitled
      ? bundle.questions.map((q) => ({
          questionId: q.id,
          orderIndex: q.orderIndex,
          prompt: q.payload.prompt,
          options: q.payload.options ?? [],
          userResponse: savedAnswers[q.id]?.response ?? null,
          answerKey: q.answerKey,
          explanationMd: q.explanationMd,
        }))
      : null;

    return apiOk({
      attemptId: attempt.id,
      status: attempt.status,
      startedAt: attempt.startedAt,
      submittedAt: attempt.submittedAt,
      assessment: {
        id: bundle.assessment.id,
        slug: bundle.assessment.slug,
        title: bundle.assessment.title,
        category: bundle.assessment.category,
        uiTheme: bundle.assessment.uiTheme,
        scoringStrategy: bundle.assessment.scoringStrategy,
      },
      organization: {
        id: bundle.organization.id,
        name: bundle.organization.name,
        branding: bundle.organization.brandingJson,
      },
      totalScore: result?.totalScore ?? null,
      passed: result?.passed ?? null,
      rank,
      breakdown: result?.breakdown ?? null,
      narrativeProfile: result
        ? {
            headline: result.narrativeProfile.headline,
            teaser: result.narrativeProfile.teaser,
            fullSummary: entitled ? result.narrativeProfile.fullSummary : null,
            strengths: entitled
              ? result.narrativeProfile.strengths
              : result.narrativeProfile.strengths.slice(0, 1),
            recommendations: entitled
              ? result.narrativeProfile.recommendations
              : result.narrativeProfile.recommendations.slice(0, 1),
            recommendedRoles: entitled
              ? result.narrativeProfile.recommendedRoles
              : undefined,
          }
        : null,
      entitlement: {
        hasFullReport: entitled,
        unlockPriceIdr: bundle.assessment.reportPriceIdr,
      },
      explanations,
      pdfReady: Boolean(result),
    });
  } catch (err) {
    return apiError(err);
  }
}
