import { describe, expect, it } from "vitest";

import { chunkBody, chunkDocument, estimateTokens, planSync } from "@/server/rag/chunk";
import { parseKnowledge } from "@/lib/knowledge";

describe("chunking", () => {
  it("keeps a short section in one chunk", () => {
    const chunks = chunkBody("- PHP 8, Laravel, Node.js.");
    expect(chunks).toHaveLength(1);
    expect(estimateTokens(chunks[0] ?? "")).toBeLessThanOrEqual(500);
  });

  it("splits long text into overlapping chunks of at most 500 tokens", () => {
    const body = Array.from({ length: 900 }, (_, index) => `posicao${index}`).join(" ");
    const chunks = chunkBody(body);
    expect(chunks.length).toBeGreaterThan(1);
    for (const chunk of chunks) {
      expect(estimateTokens(chunk)).toBeLessThanOrEqual(500);
    }
    const tail = chunks[0]?.split(" ").slice(-4).join(" ") ?? "";
    expect(chunks[1]).toContain(tail);
  });

  it("plans an idempotent sync from content hashes", () => {
    const doc = parseKnowledge(
      "perfil.md",
      "---\ntitle: Perfil\nlang: pt\ntags: [perfil]\n---\n# Perfil\n\n## Identidade\n\n- Nome: Patrick Almeida.\n",
    );
    const chunks = chunkDocument(doc);
    const hashes = chunks.map((chunk) => chunk.contentHash);
    expect(planSync(hashes, hashes)).toEqual({ upsert: [], remove: [] });
    expect(planSync(["old"], hashes).remove).toEqual(["old"]);
    expect(planSync([], hashes).upsert).toEqual(hashes);
  });
});
