import { NextRequest } from "next/server";
import { AssessmentCategorySchema } from "@/engine/schemas";
import { apiError, apiOk } from "@/lib/api-response";
import { store } from "@/server/store/repository";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const rawCategory = searchParams.get("category");
    const search = searchParams.get("search") ?? undefined;
    const page = Math.max(1, Number(searchParams.get("page") ?? 1));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") ?? 12)));

    const category = rawCategory
      ? AssessmentCategorySchema.parse(rawCategory)
      : undefined;

    const all = await store.listPublicAssessments({ category, search });
    const start = (page - 1) * limit;
    const items = all.slice(start, start + limit);

    return apiOk({
      items,
      pagination: {
        page,
        limit,
        total: all.length,
      },
    });
  } catch (err) {
    return apiError(err);
  }
}
