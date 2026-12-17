import { apiOk } from "@/lib/api-response";
import { runtimeFlags } from "@/lib/env";

export async function GET() {
  return apiOk({
    status: "ok",
    mode: runtimeFlags.hasDatabase ? "neon-postgres" : "local-demo",
    services: {
      database: runtimeFlags.hasDatabase ? "configured" : "local-memory",
      redis: runtimeFlags.hasRedis ? "upstash-redis" : "local-memory",
      storage: runtimeFlags.hasR2 ? "cloudflare-r2" : "local-stream",
      jobs: runtimeFlags.hasInngest ? "inngest" : "inline-fast-path",
      payment: runtimeFlags.hasXendit ? "xendit-live" : "xendit-deferred",
    },
  });
}
