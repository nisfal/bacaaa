import { redirect } from "next/navigation";
import { StudioWorkbenchClient } from "@/features/studio/StudioWorkbenchClient";
import { getCurrentSession } from "@/lib/session";
import { store } from "@/server/store/repository";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Studio B2B & Bank Soal",
};

export default async function StudioPage() {
  const user = await getCurrentSession();
  if (!user) {
    redirect("/login?next=/studio");
  }

  const orgId = user.activeOrganizationId || "org_bimbel_nusantara";
  const [creditsData, assessments] = await Promise.all([
    store.getOrgCreditsAndTokens(orgId),
    store.listOrgAssessments(orgId),
  ]);

  return (
    <StudioWorkbenchClient
      organization={creditsData.organization}
      assessments={assessments}
      ledger={creditsData.ledger}
      tokens={creditsData.tokens}
    />
  );
}
