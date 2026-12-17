import { NextRequest } from "next/server";
import { z } from "zod";
import { ApiError, apiError, apiOk } from "@/lib/api-response";
import { paymentGateway } from "@/lib/payment";
import { requireSession } from "@/lib/session";
import { createId } from "@/lib/utils";
import { store } from "@/server/store/repository";

const CheckoutBodySchema = z.object({
  type: z.enum(["b2c_report_unlock", "b2c_assessment_access", "b2b_credit_topup"]),
  resourceId: z.string().min(1),
  organizationId: z.string().optional(),
  paymentMethod: z.string().optional(),
  devPreviewUnlock: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const user = await requireSession();
    const body = CheckoutBodySchema.parse(await req.json());

    // While Xendit is intentionally skipped in MVP, allow preview unlock on B2C report
    // so users can verify full pembahasan & PDF download end-to-end locally.
    if (!paymentGateway.isEnabled() && body.devPreviewUnlock && body.type === "b2c_report_unlock") {
      const attempt = await store.getAttemptById(body.resourceId);
      if (!attempt || attempt.userId !== user.id) {
        throw new ApiError(404, "NOT_FOUND", "Sesi ujian tidak ditemukan.");
      }

      const entitlement = await store.grantEntitlement({
        userId: user.id,
        organizationId: attempt.organizationId,
        resourceType: "attempt_full_report",
        resourceId: attempt.id,
      });

      return apiOk(
        {
          mode: "mvp-preview-unlock",
          gateway: "xendit-deferred",
          entitlementGranted: true,
          entitlementId: entitlement.id,
        },
        201
      );
    }

    const orderId = createId("ord").toUpperCase();
    const invoice = await paymentGateway.createInvoice({
      orderId,
      amountIdr: 49000,
      description: `Pembayaran ${body.type} (${body.resourceId})`,
      payerEmail: user.email,
      paymentMethod: body.paymentMethod,
    });

    return apiOk(invoice, 201);
  } catch (err) {
    return apiError(err);
  }
}
