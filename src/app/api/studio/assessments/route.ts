import { NextRequest } from "next/server";
import { z } from "zod";
import {
  AssessmentCategorySchema,
  BehaviorConfigSchema,
  ScoringConfigSchema,
  ScoringStrategySchema,
  UiThemeSchema,
} from "@/engine/schemas";
import { apiError, apiOk } from "@/lib/api-response";
import { requireOrgAccess, requireSession } from "@/lib/session";
import { store } from "@/server/store/repository";

const CreateAssessmentSchema = z.object({
  slug: z
    .string()
    .min(3)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung."),
  title: z.string().min(4).max(160),
  description: z.string().max(1000).default(""),
  category: AssessmentCategorySchema,
  uiTheme: UiThemeSchema,
  scoringStrategy: ScoringStrategySchema,
  durationSeconds: z.number().int().min(60).max(14_400).default(1800),
  priceIdr: z.number().int().min(0).default(0),
  reportPriceIdr: z.number().int().min(0).default(0),
  isPublic: z.boolean().default(false),
  behaviorConfig: BehaviorConfigSchema,
  scoringConfig: ScoringConfigSchema,
});

export async function GET(req: NextRequest) {
  try {
    const user = await requireSession();
    const orgId =
      req.headers.get("x-organization-id") ?? user.activeOrganizationId;
    await requireOrgAccess(user.id, orgId, [
      "owner",
      "author",
      "psychologist",
      "proctor",
    ]);

    const items = await store.listOrgAssessments(orgId);
    return apiOk({ organizationId: orgId, items });
  } catch (err) {
    return apiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireSession();
    const orgId =
      req.headers.get("x-organization-id") ?? user.activeOrganizationId;
    await requireOrgAccess(user.id, orgId, ["owner", "author", "psychologist"]);

    const body = CreateAssessmentSchema.parse(await req.json());
    const created = await store.createAssessment({
      organizationId: orgId,
      slug: body.slug,
      title: body.title,
      description: body.description,
      category: body.category,
      status: "draft",
      uiTheme: body.uiTheme,
      behaviorConfig: body.behaviorConfig,
      scoringStrategy: body.scoringStrategy,
      scoringConfig: body.scoringConfig,
      isPublic: body.isPublic,
      durationSeconds: body.durationSeconds,
      priceIdr: body.priceIdr,
      reportPriceIdr: body.reportPriceIdr,
    });

    return apiOk(created, 201);
  } catch (err) {
    return apiError(err);
  }
}
