import { z } from "zod";

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  DATABASE_URL: z.string().optional().default(""),
  BETTER_AUTH_SECRET: z
    .string()
    .optional()
    .default("dev-only-better-auth-secret-change-in-production-32ch"),
  BETTER_AUTH_URL: z.string().url().default("http://localhost:3000"),
  UPSTASH_REDIS_REST_URL: z.string().optional().default(""),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional().default(""),
  R2_ACCOUNT_ID: z.string().optional().default(""),
  R2_ACCESS_KEY_ID: z.string().optional().default(""),
  R2_SECRET_ACCESS_KEY: z.string().optional().default(""),
  R2_BUCKET_PUBLIC: z.string().optional().default("assessment-media-public"),
  R2_BUCKET_PRIVATE: z.string().optional().default("assessment-reports-private"),
  R2_PUBLIC_CDN_URL: z.string().optional().default(""),
  INNGEST_EVENT_KEY: z.string().optional().default(""),
  INNGEST_SIGNING_KEY: z.string().optional().default(""),
  XENDIT_SECRET_KEY: z.string().optional().default(""),
  XENDIT_WEBHOOK_TOKEN: z.string().optional().default(""),
});

const parsed = EnvSchema.safeParse(process.env);

export const env = parsed.success
  ? parsed.data
  : EnvSchema.parse({});

export const runtimeFlags = {
  hasDatabase: Boolean(env.DATABASE_URL && env.DATABASE_URL.startsWith("postgres")),
  hasRedis: Boolean(env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN),
  hasR2: Boolean(
    env.R2_ACCOUNT_ID && env.R2_ACCESS_KEY_ID && env.R2_SECRET_ACCESS_KEY
  ),
  hasInngest: Boolean(env.INNGEST_EVENT_KEY),
  hasXendit: Boolean(env.XENDIT_SECRET_KEY),
};
