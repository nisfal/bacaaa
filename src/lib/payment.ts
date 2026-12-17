import { env, runtimeFlags } from "./env";
import { ApiError } from "./api-response";

export interface CheckoutPayload {
  orderId: string;
  amountIdr: number;
  description: string;
  payerEmail: string;
  paymentMethod?: string;
}

export interface CheckoutSessionResult {
  gateway: "xendit";
  gatewayOrderId: string;
  invoiceUrl: string;
  expiresAt: string;
}

/**
 * Xendit payment adapter (intentionally deferred per MVP scope).
 * Database tables (payments, entitlements, credit_ledger) are fully wired;
 * populate XENDIT_SECRET_KEY and XENDIT_WEBHOOK_TOKEN when enabling live billing.
 */
export const paymentGateway = {
  provider: "xendit" as const,

  isEnabled(): boolean {
    return runtimeFlags.hasXendit;
  },

  async createInvoice(payload: CheckoutPayload): Promise<CheckoutSessionResult> {
    if (!runtimeFlags.hasXendit) {
      throw new ApiError(
        503,
        "PAYMENT_NOT_CONFIGURED",
        "Integrasi Xendit sedang dinonaktifkan pada tahap MVP awal. Set XENDIT_SECRET_KEY untuk mengaktifkan pembayaran langsung."
      );
    }

    const authHeader = Buffer.from(`${env.XENDIT_SECRET_KEY}:`).toString("base64");
    const response = await fetch("https://api.xendit.co/v2/invoices", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        external_id: payload.orderId,
        amount: payload.amountIdr,
        payer_email: payload.payerEmail,
        description: payload.description,
        currency: "IDR",
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new ApiError(502, "INTERNAL_ERROR", `Xendit invoice gagal dibuat: ${errorText}`);
    }

    const data = (await response.json()) as {
      external_id: string;
      invoice_url: string;
      expiry_date: string;
    };

    return {
      gateway: "xendit",
      gatewayOrderId: data.external_id,
      invoiceUrl: data.invoice_url,
      expiresAt: data.expiry_date,
    };
  },

  verifyWebhookToken(headerToken: string | null): boolean {
    if (!runtimeFlags.hasXendit || !env.XENDIT_WEBHOOK_TOKEN) {
      return false;
    }
    if (!headerToken) return false;
    return headerToken === env.XENDIT_WEBHOOK_TOKEN;
  },
};
