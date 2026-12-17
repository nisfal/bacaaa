import { NextRequest } from "next/server";
import { z } from "zod";
import { ApiError, apiError, apiOk } from "@/lib/api-response";
import { examRedis } from "@/lib/redis";
import { requireSession } from "@/lib/session";
import { store } from "@/server/store/repository";

const RedeemBodySchema = z.object({
  code: z.string().min(4).max(64),
});

export async function POST(req: NextRequest) {
  try {
    const user = await requireSession();
    const rate = await examRedis.checkRateLimit(`redeem:${user.id}`, 15, 60_000);
    if (!rate.allowed) {
      throw new ApiError(429, "RATE_LIMITED", "Terlalu banyak percobaan redeem kode.");
    }

    const body = RedeemBodySchema.parse(await req.json());
    const result = await store.redeemAccessToken(user.id, body.code);

    return apiOk({
      entitlementId: result.entitlement.id,
      organization: {
        id: result.organization.id,
        name: result.organization.name,
        slug: result.organization.slug,
        branding: result.organization.brandingJson,
      },
      assessment: {
        id: result.assessment.id,
        slug: result.assessment.slug,
        title: result.assessment.title,
        category: result.assessment.category,
      },
    });
  } catch (err) {
    return apiError(err);
  }
}
