import { readKnowledgeFiles } from "@/lib/read-knowledge";
import { parseKnowledge } from "@/lib/knowledge";
import type { ChunkDraft } from "@/server/rag/chunk";
import { chunkDocument, planSync } from "@/server/rag/chunk";
import { embedTexts } from "@/server/rag/embeddings";
import {
  deleteDocuments,
  listDocumentHashes,
  upsertDocuments,
} from "@/server/repositories/documents";

const EMBED_BATCH = 64;

export type IngestReport = {
  files: number;
  chunks: number;
  embedded: number;
  removed: number;
};

export async function ingestKnowledge(): Promise<IngestReport> {
  const files = readKnowledgeFiles();
  const chunks = files.flatMap((file) => chunkDocument(parseKnowledge(file.file, file.raw)));
  const existing = await listDocumentHashes();
  const plan = planSync(
    existing.map((row) => row.contentHash),
    chunks.map((chunk) => chunk.contentHash),
  );
  const toEmbed = chunks.filter((chunk) => plan.upsert.includes(chunk.contentHash));

  for (let index = 0; index < toEmbed.length; index += EMBED_BATCH) {
    const batch = toEmbed.slice(index, index + EMBED_BATCH);
    const embeddings = await embedTexts(batch.map((chunk) => chunk.content));
    await upsertDocuments(batch, embeddings);
  }

  const staleIds = existing
    .filter((row) => plan.remove.includes(row.contentHash))
    .map((row) => row.id);
  await deleteDocuments(staleIds);

  return {
    files: files.length,
    chunks: chunks.length,
    embedded: toEmbed.length,
    removed: staleIds.length,
  };
}

export type { ChunkDraft };
