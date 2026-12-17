import type {
  AnswerKey,
  AnswerResponse,
  AssessmentCategory,
  AssessmentStatus,
  BehaviorConfig,
  InteractionType,
  NarrativeProfile,
  OrganizationBranding,
  QuestionPayload,
  ResultBreakdown,
  ScoringConfig,
  ScoringStrategy,
  UiTheme,
} from "@/engine/schemas";
import type { AttemptStatus, AttemptTelemetry } from "@/db/schema/attempt";

export interface OrganizationRecord {
  id: string;
  slug: string;
  name: string;
  brandingJson: OrganizationBranding;
  plan: string;
  creditBalance: number;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  globalRole: string;
}

export interface AssessmentRecord {
  id: string;
  organizationId: string;
  slug: string;
  title: string;
  description: string;
  category: AssessmentCategory;
  status: AssessmentStatus;
  uiTheme: UiTheme;
  behaviorConfig: BehaviorConfig;
  scoringStrategy: ScoringStrategy;
  scoringConfig: ScoringConfig;
  isPublic: boolean;
  durationSeconds: number;
  priceIdr: number;
  reportPriceIdr: number;
  version: number;
  createdAt: string;
}

export interface SectionRecord {
  id: string;
  assessmentId: string;
  code: string;
  title: string;
  instructions: string | null;
  orderIndex: number;
  durationSeconds: number | null;
  passingThreshold: number | null;
}

export interface QuestionRecord {
  id: string;
  assessmentId: string;
  sectionId: string;
  orderIndex: number;
  interactionType: InteractionType;
  payload: QuestionPayload;
  answerKey: AnswerKey;
  explanationMd: string | null;
}

/**
 * Guaranteed client-safe question DTO (strips answerKey & explanationMd).
 */
export interface ClientSafeQuestion {
  id: string;
  sectionId: string;
  orderIndex: number;
  interactionType: InteractionType;
  payload: QuestionPayload;
}

export interface AttemptRecord {
  id: string;
  assessmentId: string;
  organizationId: string;
  userId: string;
  status: AttemptStatus;
  startedAt: string;
  expiresAt: string;
  submittedAt: string | null;
  telemetry: AttemptTelemetry;
  assessmentVersion: number;
  submissionReason: string | null;
}

export interface AttemptAnswerRecord {
  id: string;
  attemptId: string;
  questionId: string;
  response: AnswerResponse;
  isFlagged: boolean;
  timeSpentMs: number;
  updatedAt: string;
}

export interface AttemptResultRecord {
  id: string;
  attemptId: string;
  totalScore: number | null;
  passed: boolean | null;
  breakdown: ResultBreakdown;
  narrativeProfile: NarrativeProfile;
  pdfStorageKey: string | null;
  engineVersion: string;
  computedAt: string;
}

export interface EntitlementRecord {
  id: string;
  userId: string;
  organizationId: string;
  resourceType: "attempt_full_report" | "assessment_access";
  resourceId: string;
  grantedAt: string;
}

export interface AccessTokenRecord {
  id: string;
  organizationId: string;
  assessmentId: string;
  code: string;
  maxUses: number;
  usedCount: number;
  expiresAt: string | null;
  createdAt: string;
}

export interface CreditLedgerRecord {
  id: string;
  organizationId: string;
  delta: number;
  balanceAfter: number;
  reason: string;
  referenceId: string | null;
  createdAt: string;
}
