import { readRagConfig } from "@/server/rag/config";

type EmbeddingResponse = {
  data?: { embedding?: number[]; index?: number }[];
  error?: { message?: string };
};

export async function embedTexts(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) return [];
  const config = readRagConfig();
  const apiKey = process.env.EMBEDDINGS_API_KEY;
  if (!apiKey) throw new Error("EMBEDDINGS_API_KEY is not set");

  const response = await fetch(`${config.embeddingsBaseUrl}/embeddings`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(
      config.embeddingsProvider === "voyage"
        ? { model: config.embeddingModel, input: texts }
        : { model: config.embeddingModel, input: texts },
    ),
  });

  const payload = (await response.json()) as EmbeddingResponse;
  if (!response.ok) {
    throw new Error(payload.error?.message || `Embeddings request failed (${response.status})`);
  }

  const rows = [...(payload.data ?? [])].sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
  if (rows.length !== texts.length) {
    throw new Error(`Expected ${texts.length} embeddings and received ${rows.length}`);
  }

  return rows.map((row, index) => {
    const embedding = row.embedding;
    if (!embedding || embedding.length !== config.embeddingDimensions) {
      throw new Error(
        `Embedding ${index} has ${embedding?.length ?? 0} dimensions; the database expects ${config.embeddingDimensions}.`,
      );
    }
    return embedding;
  });
}

export async function embedText(text: string): Promise<number[]> {
  const [embedding] = await embedTexts([text]);
  if (!embedding) throw new Error("Empty embedding response");
  return embedding;
}
