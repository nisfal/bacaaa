import { NextRequest } from "next/server";
import { z } from "zod";
import { apiError, apiOk } from "@/lib/api-response";
import { requireOrgAccess, requireSession } from "@/lib/session";
import { store } from "@/server/store/repository";

const CreateCohortTokenSchema = z.object({
  assessmentId: z.string().min(1),
  prefix: z.string().min(2).max(24).default("COHORT"),
  quantity: z.number().int().min(1).max(20).default(1),
  maxUsesPerCode: z.number().int().min(1).max(500).default(25),
  expiresAt: z.string().datetime().nullable().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const user = await requireSession();
    const orgId =
      req.headers.get("x-organization-id") ?? user.activeOrganizationId;
    await requireOrgAccess(user.id, orgId, ["owner", "proctor"]);

    const body = CreateCohortTokenSchema.parse(await req.json());
    const result = await store.createCohortTokens({
      organizationId: orgId,
      assessmentId: body.assessmentId,
      prefix: body.prefix,
      quantity: body.quantity,
      maxUsesPerCode: body.maxUsesPerCode,
      expiresAt: body.expiresAt ?? null,
    });

    return apiOk(result, 201);
  } catch (err) {
    return apiError(err);
  }
}
