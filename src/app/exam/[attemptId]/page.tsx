import { redirect } from "next/navigation";
import { ExamRunnerClient } from "@/features/exam-runner/ExamRunnerClient";
import { getCurrentSession } from "@/lib/session";
import { store, toClientSafeQuestions } from "@/server/store/repository";

export const dynamic = "force-dynamic";

export default async function ExamRunnerPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;
  const user = await getCurrentSession();
  if (!user) {
    redirect(`/login?next=/exam/${attemptId}`);
  }

  const attempt = await store.getAttemptById(attemptId);
  if (!attempt || attempt.userId !== user.id) {
    redirect("/katalog");
  }

  if (attempt.status === "completed" || attempt.status === "scoring") {
    redirect(`/results/${attemptId}`);
  }

  const bundle = await store.getAssessmentBundleById(attempt.assessmentId);
  if (!bundle) {
    redirect("/katalog");
  }

  const savedAnswers = await store.getAttemptAnswersMap(attemptId);

  return (
    <ExamRunnerClient
      initial={{
        attemptId: attempt.id,
        assessmentId: bundle.assessment.id,
        assessmentSlug: bundle.assessment.slug,
        title: bundle.assessment.title,
        organizationName: bundle.organization.name,
        uiTheme: bundle.assessment.uiTheme,
        behaviorConfig: bundle.assessment.behaviorConfig,
        status: attempt.status,
        startedAt: attempt.startedAt,
        expiresAt: attempt.expiresAt,
        serverNow: new Date().toISOString(),
        sections: bundle.sections,
        questions: toClientSafeQuestions(bundle.questions),
        savedAnswers,
      }}
    />
  );
}
