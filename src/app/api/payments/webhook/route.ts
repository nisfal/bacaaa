import { NextRequest } from "next/server";
import { ApiError, apiError, apiOk } from "@/lib/api-response";
import { paymentGateway } from "@/lib/payment";

export async function POST(req: NextRequest) {
  try {
    const callbackToken = req.headers.get("x-callback-token");
    if (!paymentGateway.verifyWebhookToken(callbackToken)) {
      throw new ApiError(
        409,
        "INVALID_WEBHOOK_SIGNATURE",
        "Xendit callback token tidak valid atau integrasi pembayaran belum diaktifkan."
      );
    }

    const payload = (await req.json()) as {
      external_id?: string;
      status?: string;
    };

    return apiOk({
      received: true,
      gateway: "xendit",
      externalId: payload.external_id ?? null,
      status: payload.status ?? "unknown",
    });
  } catch (err) {
    return apiError(err);
  }
}
