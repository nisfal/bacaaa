import type {
  AnswerResponse,
  ScoringConfig,
  ScoringEvaluationOutput,
  ScoringStrategy,
} from "@/engine/schemas";
import { dimensionMatrixEvaluator } from "./dimension-matrix";
import { rubricDevelopmentalEvaluator } from "./rubric-developmental";
import { speedAccuracyEvaluator } from "./speed-accuracy";
import type {
  ScoringEvaluator,
  ScoringQuestionInput,
  ScoringSectionInput,
} from "./types";
import { weightedCategoryEvaluator } from "./weighted-category";

const evaluators = new Map<ScoringStrategy, ScoringEvaluator<ScoringConfig>>([
  [
    "weighted_category",
    weightedCategoryEvaluator as unknown as ScoringEvaluator<ScoringConfig>,
  ],
  [
    "dimension_matrix",
    dimensionMatrixEvaluator as unknown as ScoringEvaluator<ScoringConfig>,
  ],
  [
    "speed_accuracy",
    speedAccuracyEvaluator as unknown as ScoringEvaluator<ScoringConfig>,
  ],
  [
    "rubric_developmental",
    rubricDevelopmentalEvaluator as unknown as ScoringEvaluator<ScoringConfig>,
  ],
]);

export function registerScoringEvaluator(
  evaluator: ScoringEvaluator<ScoringConfig>
): void {
  evaluators.set(evaluator.strategy, evaluator);
}

export function listRegisteredStrategies(): ScoringStrategy[] {
  return Array.from(evaluators.keys());
}

export function evaluateAssessmentAttempt(input: {
  strategy: ScoringStrategy;
  sections: ScoringSectionInput[];
  questions: ScoringQuestionInput[];
  answers: Record<string, AnswerResponse>;
  config: ScoringConfig;
}): ScoringEvaluationOutput {
  const evaluator = evaluators.get(input.strategy);
  if (!evaluator) {
    throw new Error(`Scoring strategy "${input.strategy}" belum terdaftar.`);
  }
  if (input.config.strategy !== input.strategy) {
    throw new Error(
      `Konfigurasi scoring "${input.config.strategy}" tidak cocok dengan strategi "${input.strategy}".`
    );
  }
  return evaluator.evaluate({
    sections: input.sections,
    questions: input.questions,
    answers: input.answers,
    config: input.config,
  });
}
