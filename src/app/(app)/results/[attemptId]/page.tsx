import { redirect } from "next/navigation";
import { ResultViewClient } from "@/features/reporting/ResultViewClient";
import { examRedis } from "@/lib/redis";
import { getCurrentSession } from "@/lib/session";
import { store } from "@/server/store/repository";

export const dynamic = "force-dynamic";

export default async function ResultDetailPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;
  const user = await getCurrentSession();
  if (!user) {
    redirect(`/login?next=/results/${attemptId}`);
  }

  const attempt = await store.getAttemptById(attemptId);
  if (!attempt || attempt.userId !== user.id) {
    redirect("/dashboard");
  }

  const [bundle, result, savedAnswers] = await Promise.all([
    store.getAssessmentBundleById(attempt.assessmentId),
    store.getAttemptResult(attemptId),
    store.getAttemptAnswersMap(attemptId),
  ]);

  if (!bundle || !result) {
    redirect(`/exam/${attemptId}`);
  }

  const entitled =
    bundle.assessment.reportPriceIdr <= 0 ||
    (await store.hasEntitlement(user.id, "attempt_full_report", attemptId));

  let rank = null;
  if (result.totalScore !== null) {
    const board = await examRedis.getLeaderboard(
      bundle.assessment.slug,
      10,
      user.id
    );
    if (board.myRank && board.totalParticipants > 0) {
      rank = {
        nationalRank: board.myRank.rank,
        totalParticipants: board.totalParticipants,
        percentile: Number(
          (
            ((board.totalParticipants - board.myRank.rank + 1) /
              board.totalParticipants) *
            100
          ).toFixed(1)
        ),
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

  return (
    <ResultViewClient
      data={{
        attemptId: attempt.id,
        submittedAt: attempt.submittedAt,
        assessment: {
          slug: bundle.assessment.slug,
          title: bundle.assessment.title,
          category: bundle.assessment.category,
          scoringStrategy: bundle.assessment.scoringStrategy,
        },
        organizationName: bundle.organization.name,
        totalScore: result.totalScore,
        passed: result.passed,
        rank,
        breakdown: result.breakdown,
        narrativeProfile: {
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
        },
        entitlement: {
          hasFullReport: entitled,
          unlockPriceIdr: bundle.assessment.reportPriceIdr,
        },
        explanations,
      }}
    />
  );
}
