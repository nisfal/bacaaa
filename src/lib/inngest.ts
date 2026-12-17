import { Inngest } from "inngest";
import { processAttemptScoringPipeline } from "@/server/services/finalize-attempt";

export const inngest = new Inngest({
  id: "dynamic-assessment-engine",
  name: "Dynamic Assessment Engine",
});

export const attemptSubmittedJob = inngest.createFunction(
  {
    id: "process-attempt-submitted",
    retries: 3,
  },
  { event: "attempt/submitted" },
  async ({ event, step }) => {
    const { attemptId } = event.data as { attemptId: string };

    const result = await step.run("evaluate-score-leaderboard-and-pdf", async () => {
      return processAttemptScoringPipeline(attemptId, { generatePdf: true });
    });

    return {
      attemptId,
      resultId: result.id,
      totalScore: result.totalScore,
      passed: result.passed,
      pdfStorageKey: result.pdfStorageKey,
    };
  }
);

export const inngestFunctions = [attemptSubmittedJob];
