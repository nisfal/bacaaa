import { NextRequest } from "next/server";
import { apiError, apiOk } from "@/lib/api-response";
import { requireOrgAccess, requireSession } from "@/lib/session";
import { store } from "@/server/store/repository";

export async function GET(req: NextRequest) {
  try {
    const user = await requireSession();
    const orgId =
      req.headers.get("x-organization-id") ?? user.activeOrganizationId;
    await requireOrgAccess(user.id, orgId, ["owner", "proctor"]);

    const data = await store.getOrgCreditsAndTokens(orgId);
    return apiOk({
      organizationId: data.organization.id,
      organizationName: data.organization.name,
      creditBalance: data.organization.creditBalance,
      ledger: data.ledger,
      tokens: data.tokens,
    });
  } catch (err) {
    return apiError(err);
  }
}
