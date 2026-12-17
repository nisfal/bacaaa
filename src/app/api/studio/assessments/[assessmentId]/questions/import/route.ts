import { NextRequest } from "next/server";
import { z } from "zod";
import {
  AnswerKeySchema,
  InteractionTypeSchema,
  QuestionPayloadSchema,
} from "@/engine/schemas";
import { ApiError, apiError, apiOk } from "@/lib/api-response";
import { requireOrgAccess, requireSession } from "@/lib/session";
import { store } from "@/server/store/repository";

const ImportQuestionsSchema = z.object({
  replaceExisting: z.boolean().default(false),
  questions: z
    .array(
      z.object({
        sectionCode: z.string().min(1).max(32),
        orderIndex: z.number().int().min(1),
        interactionType: InteractionTypeSchema,
        payload: QuestionPayloadSchema,
        answerKey: AnswerKeySchema,
        explanationMd: z.string().nullable().optional(),
      })
    )
    .min(1)
    .max(250),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ assessmentId: string }> }
) {
  try {
    const user = await requireSession();
    const { assessmentId } = await context.params;
    const bundle = await store.getAssessmentBundleById(assessmentId);
    if (!bundle) {
      throw new ApiError(404, "NOT_FOUND", "Asesmen tidak ditemukan.");
    }

    const orgId =
      req.headers.get("x-organization-id") ?? bundle.assessment.organizationId;
    await requireOrgAccess(user.id, orgId, ["owner", "author", "psychologist"]);

    const body = ImportQuestionsSchema.parse(await req.json());
    const result = await store.bulkImportQuestions(
      assessmentId,
      body.questions,
      body.replaceExisting
    );

    return apiOk(result, 201);
  } catch (err) {
    return apiError(err);
  }
}
