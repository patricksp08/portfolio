import type { ChunkDraft } from "@/server/rag/chunk";
import type { RetrievedChunk } from "@/server/rag/answer";
import { getSupabase } from "@/server/supabase";

type MatchRow = {
  id: string;
  content: string;
  metadata: {
    file?: string;
    section?: string;
    title?: string;
  };
  similarity: number;
};

export async function listDocumentHashes(): Promise<{ id: string; contentHash: string }[]> {
  const { data, error } = await getSupabase().from("documents").select("id, content_hash");
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    id: String(row.id),
    contentHash: String(row.content_hash),
  }));
}

export async function upsertDocuments(chunks: ChunkDraft[], embeddings: number[][]): Promise<void> {
  const rows = chunks.map((chunk, index) => ({
    content: chunk.content,
    content_hash: chunk.contentHash,
    metadata: chunk.metadata,
    embedding: embeddings[index],
  }));

  const { error } = await getSupabase().from("documents").upsert(rows, {
    onConflict: "content_hash",
  });
  if (error) throw new Error(error.message);
}

export async function deleteDocuments(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const { error } = await getSupabase().from("documents").delete().in("id", ids);
  if (error) throw new Error(error.message);
}

export async function matchDocuments(
  embedding: number[],
  topK: number,
  threshold: number,
): Promise<RetrievedChunk[]> {
  const { data, error } = await getSupabase().rpc("match_documents", {
    query_embedding: embedding,
    match_count: topK,
    match_threshold: threshold,
  });
  if (error) throw new Error(error.message);

  return ((data ?? []) as MatchRow[]).map((row) => ({
    file: row.metadata?.file ?? "unknown",
    section: row.metadata?.section ?? row.metadata?.title ?? "unknown",
    content: row.content,
    similarity: row.similarity,
  }));
}
