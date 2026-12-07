import { describe, expect, it } from "vitest";

import { readKnowledgeFiles } from "@/lib/read-knowledge";
import { parseKnowledge } from "@/lib/knowledge";
import { buildPageModel, KNOWLEDGE_FILES } from "@/lib/page-model";
import { splitList } from "@/lib/format";

const files = readKnowledgeFiles();
const docs = files.map((file) => parseKnowledge(file.file, file.raw));

describe("knowledge base", () => {
  it("has the same topics in Portuguese and English", () => {
    for (const name of KNOWLEDGE_FILES) {
      const pt = docs.find((doc) => doc.file === name);
      const en = docs.find((doc) => doc.file === `en/${name}`);
      expect(pt, name).toBeDefined();
      expect(en, `en/${name}`).toBeDefined();
      expect(en?.sections).toHaveLength(pt?.sections.length ?? 0);
    }
  });

  it("keeps the stated facts and the open placeholders", () => {
    const pt = files
      .filter((file) => !file.file.startsWith("en/"))
      .map((file) => file.raw)
      .join("\n");
    expect(pt).toContain("Patrick Almeida");
    expect(pt).toContain("cerca de 4,5 anos");
    expect(pt).toContain("50 milhões de posições por dia");
    expect(pt).toContain("mais de 5 milhões de clientes");
    expect(pt).toContain("até 1 segundo");
    expect(pt).toContain("RAG e embeddings: em estudo");
    expect(pt).toContain("TODO: [PREENCHER]");
    expect(pt).not.toMatch(/sal[aá]rio/i);
    expect(pt).not.toMatch(/pretens[aã]o/i);
    expect(pt).not.toMatch(/diversidade/i);
  });

  it("builds both page models from those files", () => {
    const pt = buildPageModel(docs, "pt");
    const en = buildPageModel(docs, "en");
    expect(pt.name).toBe("Patrick Almeida");
    expect(pt.stats).toHaveLength(4);
    expect(pt.stats[0]?.caption).toContain("cerca de");
    expect(pt.jobs.map((job) => job.org)).toEqual(["Agência RC Marketing", "W4 Consultoria"]);
    expect(pt.contact.email).toBe("patrickaborges@hotmail.com");
    expect(en.role).toContain("Applied AI");
    expect(en.contact.github).toBe("https://github.com/patricksp08");
  });

  it("splits skill lists without breaking parentheses", () => {
    expect(splitList("Redis, filas (Redis, Laravel Jobs), Git.")).toEqual([
      "Redis",
      "filas (Redis, Laravel Jobs)",
      "Git",
    ]);
  });
});
