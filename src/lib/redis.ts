import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { runtimeFlags } from "./env";

export interface ExamSessionCache {
  attemptId: string;
  userId: string;
  assessmentId: string;
  startedAt: string;
  expiresAt: string;
  graceSeconds: number;
  strictTimer: boolean;
}

export interface LeaderboardMeta {
  displayName: string;
  passed: boolean | null;
  durationSeconds: number;
}

export interface LeaderboardEntryCache extends LeaderboardMeta {
  memberId: string;
  score: number;
}

interface MemoryKvEntry {
  value: unknown;
  expiresAtMs: number | null;
}

interface MemoryZSetEntry {
  member: string;
  score: number;
}

const globalRedisState = globalThis as unknown as {
  __assessmentMemoryKv?: Map<string, MemoryKvEntry>;
  __assessmentMemoryHash?: Map<string, Map<string, unknown>>;
  __assessmentMemoryZSet?: Map<string, Map<string, number>>;
  __assessmentMemoryRate?: Map<string, { count: number; resetAt: number }>;
};

const memoryKv =
  globalRedisState.__assessmentMemoryKv ??
  (globalRedisState.__assessmentMemoryKv = new Map());
const memoryHash =
  globalRedisState.__assessmentMemoryHash ??
  (globalRedisState.__assessmentMemoryHash = new Map());
const memoryZSet =
  globalRedisState.__assessmentMemoryZSet ??
  (globalRedisState.__assessmentMemoryZSet = new Map());
const memoryRate =
  globalRedisState.__assessmentMemoryRate ??
  (globalRedisState.__assessmentMemoryRate = new Map());

// Module-scoped ephemeral cache outside serverless handlers (per upstash-ratelimit-js skill)
const rateLimitEphemeralCache = new Map<string, number>();

/**
 * Shared Upstash Redis client initialized via Redis.fromEnv()
 * (reads UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN).
 * Null only when Upstash env vars are not set yet in local demo mode.
 */
export const redis: Redis | null = runtimeFlags.hasRedis
  ? Redis.fromEnv()
  : null;

const rateLimiters = redis
  ? {
      start: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(30, "1 m"),
        ephemeralCache: rateLimitEphemeralCache,
        analytics: true,
        timeout: 1500,
        prefix: "dae:rl:start",
      }),
      sync: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(120, "1 m"),
        ephemeralCache: rateLimitEphemeralCache,
        analytics: true,
        timeout: 1500,
        prefix: "dae:rl:sync",
      }),
      redeem: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(15, "1 m"),
        ephemeralCache: rateLimitEphemeralCache,
        analytics: true,
        timeout: 1500,
        prefix: "dae:rl:redeem",
      }),
      default: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(60, "1 m"),
        ephemeralCache: rateLimitEphemeralCache,
        analytics: true,
        timeout: 1500,
        prefix: "dae:rl:default",
      }),
    }
  : null;

function pruneKvKey(key: string) {
  const existing = memoryKv.get(key);
  if (existing && existing.expiresAtMs !== null && Date.now() > existing.expiresAtMs) {
    memoryKv.delete(key);
  }
}

function resolveLimiterKey(identifier: string): "start" | "sync" | "redeem" | "default" {
  if (identifier.startsWith("start:")) return "start";
  if (identifier.startsWith("sync:")) return "sync";
  if (identifier.startsWith("redeem:")) return "redeem";
  return "default";
}

export const examRedis = {
  isConfigured(): boolean {
    return redis !== null;
  },

  async setExamSession(session: ExamSessionCache, ttlSeconds: number): Promise<void> {
    const key = `exam:session:${session.attemptId}`;
    const ex = Math.max(60, ttlSeconds);
    if (redis) {
      // Pass native object directly — @upstash/redis handles auto-serialization
      await redis.set(key, session, { ex });
      return;
    }
    memoryKv.set(key, {
      value: session,
      expiresAtMs: Date.now() + ex * 1000,
    });
  },

  async getExamSession(attemptId: string): Promise<ExamSessionCache | null> {
    const key = `exam:session:${attemptId}`;
    if (redis) {
      return redis.get<ExamSessionCache>(key);
    }
    pruneKvKey(key);
    const hit = memoryKv.get(key);
    return (hit?.value as ExamSessionCache | undefined) ?? null;
  },

  async deleteExamSession(attemptId: string): Promise<void> {
    const key = `exam:session:${attemptId}`;
    if (redis) {
      await redis.del(key);
      return;
    }
    memoryKv.delete(key);
  },

  async acquireSubmitLock(attemptId: string, ttlSeconds = 30): Promise<boolean> {
    const key = `exam:submit-lock:${attemptId}`;
    if (redis) {
      const result = await redis.set(key, 1, { nx: true, ex: ttlSeconds });
      return result === "OK";
    }
    pruneKvKey(key);
    if (memoryKv.has(key)) return false;
    memoryKv.set(key, {
      value: 1,
      expiresAtMs: Date.now() + ttlSeconds * 1000,
    });
    return true;
  },

  async releaseSubmitLock(attemptId: string): Promise<void> {
    const key = `exam:submit-lock:${attemptId}`;
    if (redis) {
      await redis.del(key);
      return;
    }
    memoryKv.delete(key);
  },

  async recordLeaderboardScore(
    boardKey: string,
    memberKey: string,
    score: number,
    meta: LeaderboardMeta
  ): Promise<void> {
    const zKey = `leaderboard:${boardKey}`;
    const metaHashKey = `leaderboard:meta:${boardKey}`;

    if (redis) {
      // Single HTTP round-trip pipeline (ZADD keeping highest score + HSET metadata)
      const pipeline = redis.pipeline();
      pipeline.zadd(zKey, { gt: true }, { score, member: memberKey });
      pipeline.hset(metaHashKey, { [memberKey]: meta });
      await pipeline.exec();
      return;
    }

    let board = memoryZSet.get(zKey);
    if (!board) {
      board = new Map<string, number>();
      memoryZSet.set(zKey, board);
    }
    const prev = board.get(memberKey);
    if (prev === undefined || score > prev) {
      board.set(memberKey, score);
    }

    let hash = memoryHash.get(metaHashKey);
    if (!hash) {
      hash = new Map<string, unknown>();
      memoryHash.set(metaHashKey, hash);
    }
    hash.set(memberKey, meta);
  },

  async getLeaderboard(
    boardKey: string,
    limit = 50,
    viewerMemberKey?: string
  ): Promise<{
    totalParticipants: number;
    entries: Array<LeaderboardEntryCache & { rank: number }>;
    myRank: { rank: number; score: number } | null;
  }> {
    const zKey = `leaderboard:${boardKey}`;
    const metaHashKey = `leaderboard:meta:${boardKey}`;

    if (redis) {
      const pipeline = redis.pipeline();
      pipeline.zcard(zKey);
      pipeline.zrange(zKey, 0, Math.max(0, limit - 1), {
        rev: true,
        withScores: true,
      });
      if (viewerMemberKey) {
        pipeline.zrevrank(zKey, viewerMemberKey);
        pipeline.zscore(zKey, viewerMemberKey);
      }

      const results = await pipeline.exec();
      const total = Number(results[0] ?? 0);
      const rawEntries = (results[1] as Array<string | number> | null) ?? [];
      const viewerRankIdx = viewerMemberKey
        ? (results[2] as number | null)
        : null;
      const viewerScore = viewerMemberKey
        ? (results[3] as number | string | null)
        : null;

      const pairs: MemoryZSetEntry[] = [];
      for (let i = 0; i < rawEntries.length; i += 2) {
        pairs.push({
          member: String(rawEntries[i]),
          score: Number(rawEntries[i + 1] ?? 0),
        });
      }

      // Batch-fetch metadata in ONE HMGET call (avoids N+1 round-trips)
      const metaRecord =
        pairs.length > 0
          ? await redis.hmget<Record<string, LeaderboardMeta | null>>(
              metaHashKey,
              ...pairs.map((p) => p.member)
            )
          : null;

      const entries = pairs.map((pair, idx) => {
        const meta = metaRecord?.[pair.member] ?? null;
        return {
          rank: idx + 1,
          memberId: pair.member,
          score: pair.score,
          displayName: meta?.displayName ?? "Peserta",
          passed: meta?.passed ?? null,
          durationSeconds: meta?.durationSeconds ?? 0,
        };
      });

      return {
        totalParticipants: total,
        entries,
        myRank:
          viewerRankIdx !== null && viewerScore !== null
            ? { rank: viewerRankIdx + 1, score: Number(viewerScore) }
            : null,
      };
    }

    const board: Map<string, number> =
      memoryZSet.get(zKey) ?? new Map<string, number>();
    const sorted: MemoryZSetEntry[] = [];
    board.forEach((score, member) => {
      sorted.push({ member, score });
    });
    sorted.sort((a, b) => b.score - a.score);

    const hash = memoryHash.get(metaHashKey);
    const entries = sorted.slice(0, limit).map((item, idx) => {
      const meta = (hash?.get(item.member) as LeaderboardMeta | undefined) ?? null;
      return {
        rank: idx + 1,
        memberId: item.member,
        score: item.score,
        displayName: meta?.displayName ?? "Peserta",
        passed: meta?.passed ?? null,
        durationSeconds: meta?.durationSeconds ?? 0,
      };
    });

    let myRank: { rank: number; score: number } | null = null;
    if (viewerMemberKey) {
      const idx = sorted.findIndex((item) => item.member === viewerMemberKey);
      if (idx >= 0) {
        myRank = { rank: idx + 1, score: sorted[idx]!.score };
      }
    }

    return {
      totalParticipants: sorted.length,
      entries,
      myRank,
    };
  },

  async checkRateLimit(
    identifier: string,
    maxRequests = 60,
    windowMs = 60_000
  ): Promise<{
    allowed: boolean;
    limit: number;
    remaining: number;
    reset: number;
  }> {
    if (rateLimiters) {
      const limiter = rateLimiters[resolveLimiterKey(identifier)];
      const result = await limiter.limit(identifier);
      return {
        allowed: result.success,
        limit: result.limit,
        remaining: result.remaining,
        reset: result.reset,
      };
    }

    const now = Date.now();
    const bucket = memoryRate.get(identifier);
    if (!bucket || now > bucket.resetAt) {
      const resetAt = now + windowMs;
      memoryRate.set(identifier, { count: 1, resetAt });
      return {
        allowed: true,
        limit: maxRequests,
        remaining: maxRequests - 1,
        reset: resetAt,
      };
    }

    bucket.count += 1;
    const remaining = Math.max(0, maxRequests - bucket.count);
    return {
      allowed: bucket.count <= maxRequests,
      limit: maxRequests,
      remaining,
      reset: bucket.resetAt,
    };
  },
};
