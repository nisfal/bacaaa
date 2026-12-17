import { NextRequest } from "next/server";
import { z } from "zod";
import { ApiError, apiError, apiOk } from "@/lib/api-response";
import { examRedis } from "@/lib/redis";
import { requireSession } from "@/lib/session";
import { store } from "@/server/store/repository";

const StartAttemptBodySchema = z.object({
  assessmentId: z.string().min(1),
  accessTokenCode: z.string().nullable().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const user = await requireSession();
    const rate = await examRedis.checkRateLimit(`start:${user.id}`, 30, 60_000);
    if (!rate.allowed) {
      throw new ApiError(
        429,
        "RATE_LIMITED",
        "Terlalu banyak permintaan memulai sesi ujian. Coba beberapa saat lagi."
      );
    }

    const body = StartAttemptBodySchema.parse(await req.json());
    let tenantOrgId: string | undefined;

    if (body.accessTokenCode) {
      const redeemed = await store.redeemAccessToken(user.id, body.accessTokenCode);
      tenantOrgId = redeemed.organization.id;
    }

    const started = await store.startOrResumeAttempt({
      userId: user.id,
      assessmentId: body.assessmentId,
      organizationId: tenantOrgId,
    });

    return apiOk(
      {
        attemptId: started.attempt.id,
        assessmentId: started.assessment.id,
        assessmentSlug: started.assessment.slug,
        title: started.assessment.title,
        category: started.assessment.category,
        status: started.attempt.status,
        uiTheme: started.assessment.uiTheme,
        behaviorConfig: started.assessment.behaviorConfig,
        startedAt: started.attempt.startedAt,
        expiresAt: started.attempt.expiresAt,
        graceSeconds: 15,
        resumed: started.resumed,
        sections: started.sections,
        questions: started.questions,
        savedAnswers: started.savedAnswers,
      },
      started.resumed ? 200 : 201
    );
  } catch (err) {
    return apiError(err);
  }
}
