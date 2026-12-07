export type RagConfig = {
  topK: number;
  threshold: number;
  maxOutputTokens: number;
  rateLimitPerMinute: number;
  evalMinScore: number;
  embeddingModel: string;
  embeddingDimensions: number;
  embeddingsProvider: "openai" | "voyage";
  embeddingsBaseUrl: string;
  anthropicModel: string;
};

export function readRagConfig(
  env: Record<string, string | undefined> = process.env,
): RagConfig {
  const provider = env.EMBEDDINGS_PROVIDER === "voyage" ? "voyage" : "openai";
  return {
    topK: readInt(env.RAG_TOP_K, 5, 1, 20),
    threshold: readFloat(env.RAG_MATCH_THRESHOLD, 0.35, 0, 1),
    maxOutputTokens: readInt(env.RAG_MAX_OUTPUT_TOKENS, 500, 64, 2000),
    rateLimitPerMinute: readInt(env.RATE_LIMIT_PER_MINUTE, 10, 1, 100),
    evalMinScore: readFloat(env.RAG_EVAL_MIN_SCORE, 4, 1, 5),
    embeddingModel: env.EMBEDDINGS_MODEL || "text-embedding-3-small",
    embeddingDimensions: readInt(env.EMBEDDING_DIMENSIONS, 1536, 1, 8192),
    embeddingsProvider: provider,
    embeddingsBaseUrl:
      env.EMBEDDINGS_BASE_URL ||
      (provider === "voyage" ? "https://api.voyageai.com/v1" : "https://api.openai.com/v1"),
    anthropicModel: env.ANTHROPIC_MODEL || "claude-sonnet-4-5-20250929",
  };
}

function readInt(value: string | undefined, fallback: number, min: number, max: number): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, Math.round(parsed)));
}

function readFloat(value: string | undefined, fallback: number, min: number, max: number): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}
