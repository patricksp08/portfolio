import { createHash } from "node:crypto";

import type { Lang } from "@/lib/knowledge";
import { readRagConfig } from "@/server/rag/config";
import { MemoryRateLimiter, type RateLimitResult } from "@/server/rag/memory-rate-limit";
import { getSupabase, hasSupabase } from "@/server/supabase";

const memory = new MemoryRateLimiter(readRagConfig().rateLimitPerMinute, 60_000);

export function hashIp(ip: string, salt = process.env.RATE_LIMIT_SALT ?? "portfolio-rate-limit") {
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function consumeRateLimit(key: string): Promise<RateLimitResult> {
  if (!hasSupabase()) return memory.consume(key);

  try {
    const limit = readRagConfig().rateLimitPerMinute;
    const since = new Date(Date.now() - 60_000).toISOString();
    const { count, error } = await getSupabase()
      .from("rate_limit_events")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", key)
      .gte("created_at", since);
    if (error) throw new Error(error.message);
    if ((count ?? 0) >= limit) return { ok: false, retryAfterSeconds: 60 };

    const insert = await getSupabase().from("rate_limit_events").insert({ ip_hash: key });
    if (insert.error) throw new Error(insert.error.message);
    return { ok: true };
  } catch (error) {
    console.error("Rate limit fell back to memory", error);
    return memory.consume(key);
  }
}

export async function logQuestion(entry: {
  question: string;
  lang: Lang;
  sourceFiles: string[];
  refused: boolean;
}): Promise<void> {
  if (!hasSupabase()) return;
  const { error } = await getSupabase().from("chat_logs").insert({
    question: entry.question,
    lang: entry.lang,
    source_files: entry.sourceFiles,
    refused: entry.refused,
  });
  if (error) console.error("Failed to log question", error.message);
}
