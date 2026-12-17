import { cookies, headers } from "next/headers";
import { getBetterAuth } from "./auth";
import { runtimeFlags } from "./env";
import { ApiError } from "./api-response";
import { SEED_USERS } from "@/db/seed/data";
import { store } from "@/server/store/repository";

export const DEMO_USER_COOKIE = "dae_demo_user";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  globalRole: string;
  activeOrganizationId: string;
}

export async function getCurrentSession(): Promise<SessionUser | null> {
  if (runtimeFlags.hasDatabase) {
    const auth = getBetterAuth();
    if (auth) {
      const hdrs = await headers();
      const res = await auth.api.getSession({ headers: hdrs });
      if (res?.user) {
        return {
          id: res.user.id,
          name: res.user.name,
          email: res.user.email,
          globalRole: "participant",
          activeOrganizationId:
            (res.session as { activeOrganizationId?: string | null })
              ?.activeOrganizationId ?? "org_platform",
        };
      }
      return null;
    }
  }

  // Local demo mode when DATABASE_URL is not configured yet
  const cookieStore = await cookies();
  const demoUserId = cookieStore.get(DEMO_USER_COOKIE)?.value;
  if (demoUserId === "signed_out") {
    return null;
  }

  const matched =
    SEED_USERS.find((u) => u.id === demoUserId) ??
    (demoUserId ? await store.getUserById(demoUserId) : null) ??
    SEED_USERS[0]!;

  return {
    id: matched.id,
    name: matched.name,
    email: matched.email,
    globalRole: matched.globalRole,
    activeOrganizationId: "org_bimbel_nusantara",
  };
}

export async function requireSession(): Promise<SessionUser> {
  const session = await getCurrentSession();
  if (!session) {
    throw new ApiError(
      401,
      "UNAUTHORIZED",
      "Silakan masuk terlebih dahulu untuk mengakses fitur ini."
    );
  }
  return session;
}

export async function requireOrgAccess(
  userId: string,
  organizationId: string,
  allowedRoles: Array<"owner" | "author" | "psychologist" | "proctor" | "participant">
): Promise<string> {
  const role = await store.getMembershipRole(organizationId, userId);
  if (!role || !allowedRoles.includes(role as (typeof allowedRoles)[number])) {
    throw new ApiError(
      403,
      "FORBIDDEN",
      "Anda tidak memiliki izin pada organisasi yang diminta."
    );
  }
  return role;
}
