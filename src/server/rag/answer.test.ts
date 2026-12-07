import { describe, expect, it } from "vitest";

import { prepareAnswer } from "@/server/rag/answer";
import { isOutOfScope } from "@/server/rag/guardrails";
import { MemoryRateLimiter } from "@/server/rag/memory-rate-limit";
import { buildSystemPrompt } from "@/server/rag/prompt";
import { redactQuestion } from "@/server/rag/redact";
import { readRagConfig } from "@/server/rag/config";
import { encodeSse, parseSseChunk } from "@/lib/sse";

const ports = {
  rateLimit: async () => ({ ok: true as const }),
  embed: async () => [0.1],
  match: async () => [
    {
      file: "perfil.md",
      section: "Identidade",
      content: "Nome: Patrick Almeida.",
      similarity: 0.8,
    },
  ],
  complete: async function* () {
    yield "Patrick Almeida.";
  },
  log: async () => undefined,
  providersReady: () => true,
};

describe("assistant guardrails", () => {
  it("refuses salary without calling the model", async () => {
    let embedded = false;
    const plan = await prepareAnswer(
      {
        message: "Qual a pretensão salarial?",
        lang: "pt",
        ipHash: "a",
        topK: 5,
        threshold: 0.35,
      },
      {
        ...ports,
        embed: async () => {
          embedded = true;
          return [0.1];
        },
      },
    );
    expect(embedded).toBe(false);
    expect(plan.ok).toBe(true);
    if (plan.ok && plan.ready.kind === "canned") {
      expect(plan.ready.refused).toBe(true);
      expect(plan.ready.text).toContain("diretamente com o Patrick");
    }
  });

  it("does not treat client volume as a forbidden topic", () => {
    expect(isOutOfScope("APIs para mais de 5 milhões de clientes")).toBe(false);
    expect(isOutOfScope("Qual o salário atual?")).toBe(true);
  });

  it("says it does not know when retrieval is empty", async () => {
    const plan = await prepareAnswer(
      { message: "Ele mora em Lisboa?", lang: "pt", ipHash: "a", topK: 5, threshold: 0.35 },
      { ...ports, match: async () => [] },
    );
    expect(plan.ok && plan.ready.kind === "canned" && plan.ready.text).toContain(
      "Não tenho essa informação",
    );
  });

  it("builds a grounded prompt when there are sources", async () => {
    const plan = await prepareAnswer(
      { message: "Quem é o Patrick?", lang: "pt", ipHash: "a", topK: 5, threshold: 0.35 },
      ports,
    );
    expect(plan.ok).toBe(true);
    if (plan.ok && plan.ready.kind === "stream") {
      expect(plan.ready.system).toContain("somente com base nos trechos");
      expect(plan.ready.system).toContain("primeira aplicação prática");
      expect(plan.ready.system).toContain("perfil.md");
      expect(plan.ready.sources[0]?.file).toBe("perfil.md");
    }
  });

  it("rejects an empty question and limits repeated calls", async () => {
    const empty = await prepareAnswer(
      { message: "   ", lang: "en", ipHash: "a", topK: 5, threshold: 0.35 },
      ports,
    );
    expect(empty.ok).toBe(false);
    if (!empty.ok) expect(empty.status).toBe(400);

    const limiter = new MemoryRateLimiter(2, 60_000, () => 1_000);
    expect(limiter.consume("ip").ok).toBe(true);
    expect(limiter.consume("ip").ok).toBe(true);
    const blocked = limiter.consume("ip");
    expect(blocked.ok).toBe(false);
  });

  it("redacts contacts before logging and parses the stream", () => {
    expect(redactQuestion("meu email é ana@example.com e 11 99999-0000")).toBe(
      "meu email é [email] e [telefone]",
    );
    const encoded = encodeSse("delta", { text: "Olá" });
    expect(parseSseChunk(encoded).events[0]?.event).toBe("delta");
    expect(buildSystemPrompt("en", [])).toContain("English");
    expect(readRagConfig({}).topK).toBe(5);
    expect(readRagConfig({}).threshold).toBe(0.35);
  });
});
