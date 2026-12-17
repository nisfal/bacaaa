import { NextRequest } from "next/server";
import { z } from "zod";
import {
  AssessmentStatusSchema,
  BehaviorConfigSchema,
  UiThemeSchema,
} from "@/engine/schemas";
import { ApiError, apiError, apiOk } from "@/lib/api-response";
import { requireOrgAccess, requireSession } from "@/lib/session";
import { store } from "@/server/store/repository";

const PatchAssessmentSchema = z.object({
  title: z.string().min(4).max(160).optional(),
  description: z.string().max(1000).optional(),
  status: AssessmentStatusSchema.optional(),
  isPublic: z.boolean().optional(),
  uiTheme: UiThemeSchema.optional(),
  durationSeconds: z.number().int().min(60).max(14_400).optional(),
  priceIdr: z.number().int().min(0).optional(),
  reportPriceIdr: z.number().int().min(0).optional(),
  behaviorConfig: BehaviorConfigSchema.optional(),
});

export async function PATCH(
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

    const patch = PatchAssessmentSchema.parse(await req.json());
    const updated = await store.updateAssessment(assessmentId, patch);
    return apiOk(updated);
  } catch (err) {
    return apiError(err);
  }
}
