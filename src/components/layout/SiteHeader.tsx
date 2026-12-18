import { HeaderShellClient } from "@/components/layout/HeaderNavClient";
import { getCurrentSession } from "@/lib/session";

export async function SiteHeader() {
  const user = await getCurrentSession();
  return <HeaderShellClient isLoggedIn={Boolean(user)} />;
}
