import type {
  AnswerKey,
  AnswerResponse,
  InteractionType,
  ScoringConfig,
  ScoringEvaluationOutput,
  ScoringStrategy,
} from "@/engine/schemas";

export interface ScoringSectionInput {
  id: string;
  code: string;
  title: string;
  passingThreshold: number | null;
}

export interface ScoringQuestionInput {
  id: string;
  sectionId: string;
  interactionType: InteractionType;
  answerKey: AnswerKey;
}

export interface ScoringContext<TConfig extends ScoringConfig = ScoringConfig> {
  sections: ScoringSectionInput[];
  questions: ScoringQuestionInput[];
  answers: Record<string, AnswerResponse>;
  config: TConfig;
}

export interface ScoringEvaluator<TConfig extends ScoringConfig = ScoringConfig> {
  readonly strategy: ScoringStrategy;
  readonly version: string;
  evaluate(ctx: ScoringContext<TConfig>): ScoringEvaluationOutput;
}
