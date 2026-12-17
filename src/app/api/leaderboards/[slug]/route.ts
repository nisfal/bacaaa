import { NextRequest } from "next/server";
import { ApiError, apiError, apiOk } from "@/lib/api-response";
import { examRedis } from "@/lib/redis";
import { getCurrentSession } from "@/lib/session";
import { store } from "@/server/store/repository";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const bundle = await store.getAssessmentBySlug(slug);
    if (!bundle) {
      throw new ApiError(404, "NOT_FOUND", "Paket asesmen tidak ditemukan.");
    }

    const scope =
      req.nextUrl.searchParams.get("scope") === "organization"
        ? "organization"
        : "national";
    const limit = Math.min(
      100,
      Math.max(1, Number(req.nextUrl.searchParams.get("limit") ?? 50))
    );

    const session = await getCurrentSession();
    const orgHeader = req.headers.get("x-organization-id");
    const boardKey =
      scope === "organization" && orgHeader ? `${orgHeader}:${slug}` : slug;

    const board = await examRedis.getLeaderboard(
      boardKey,
      limit,
      session?.id
    );

    return apiOk({
      assessmentSlug: slug,
      assessmentTitle: bundle.assessment.title,
      scope,
      totalParticipants: board.totalParticipants,
      entries: board.entries,
      myRank: board.myRank,
    });
  } catch (err) {
    return apiError(err);
  }
}
