import type {
  AnswerResponse,
  BehaviorConfig,
  UiTheme,
} from "@/engine/schemas";
import type { ClientSafeQuestion } from "@/server/store/types";

export interface QuestionRendererProps {
  question: ClientSafeQuestion;
  value: AnswerResponse | undefined;
  onChange: (response: AnswerResponse) => void;
  uiTheme: UiTheme;
  behaviorConfig: BehaviorConfig;
  onAutoAdvance?: () => void;
}
