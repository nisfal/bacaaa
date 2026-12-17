import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { organization } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { getDb, schema } from "@/db";
import { env, runtimeFlags } from "./env";

let authInstance: ReturnType<typeof createBetterAuth> | null = null;

function createBetterAuth(includeNextCookiesPlugin = true) {
  const db = getDb();
  return betterAuth({
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: {
        user: schema.users,
        session: schema.sessions,
        account: schema.accounts,
        verification: schema.verifications,
        organization: schema.organizations,
        member: schema.organizationMembers,
        invitation: schema.invitations,
      },
    }),
    emailAndPassword: {
      enabled: true,
      autoSignIn: includeNextCookiesPlugin,
    },
    plugins: includeNextCookiesPlugin
      ? [
          organization({
            allowUserToCreateOrganization: true,
          }),
          nextCookies(),
        ]
      : [
          organization({
            allowUserToCreateOrganization: true,
          }),
        ],
  });
}

export function getBetterAuth() {
  if (!runtimeFlags.hasDatabase) {
    return null;
  }
  if (!authInstance) {
    authInstance = createBetterAuth(true);
  }
  return authInstance;
}

export function getCliBetterAuth() {
  if (!process.env.DATABASE_URL && !runtimeFlags.hasDatabase) {
    return null;
  }
  return createBetterAuth(false);
}
