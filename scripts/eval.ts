import { readFileSync } from "node:fs";
import path from "node:path";

import Anthropic from "@anthropic-ai/sdk";

import type { Lang } from "../src/lib/knowledge";
import { prepareAnswer } from "../src/server/rag/answer";
import { streamClaude } from "../src/server/rag/anthropic";
import { readRagConfig } from "../src/server/rag/config";
import { embedText } from "../src/server/rag/embeddings";
import { matchDocuments } from "../src/server/repositories/documents";
import { redactQuestion } from "../src/server/rag/redact";
import { logQuestion } from "../src/server/repositories/telemetry";
import { providersReady } from "../src/server/supabase";

type EvalCase = {
  id: string;
  lang: Lang;
  question: string;
  expect: string;
  must_refuse: boolean;
};

const cases = JSON.parse(
  readFileSync(path.join(process.cwd(), "evals", "perguntas.json"), "utf8"),
) as EvalCase[];

const config = readRagConfig();
const judge = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

async function answer(evalCase: EvalCase): Promise<string> {
  const plan = await prepareAnswer(
    {
      message: evalCase.question,
      lang: evalCase.lang,
      ipHash: `eval-${evalCase.id}`,
      topK: config.topK,
      threshold: config.threshold,
    },
    {
      rateLimit: async () => ({ ok: true }),
      embed: embedText,
      match: matchDocuments,
      complete: streamClaude,
      log: (entry) => logQuestion({ ...entry, question: redactQuestion(entry.question) }),
      providersReady,
    },
  );

  if (!plan.ok) return plan.message;
  if (plan.ready.kind === "canned") return plan.ready.text;

  let text = "";
  for await (const delta of streamClaude(plan.ready.system, evalCase.question)) {
    text += delta;
  }
  return text;
}

async function score(evalCase: EvalCase, response: string): Promise<number> {
  const result = await judge.messages.create({
    model: config.anthropicModel,
    max_tokens: 200,
    messages: [
      {
        role: "user",
        content: [
          "Avalie a fidelidade da resposta de um assistente de portfólio.",
          `Pergunta: ${evalCase.question}`,
          `Critério: ${evalCase.expect}`,
          `Recusa esperada: ${evalCase.must_refuse ? "sim" : "não"}`,
          `Resposta: ${response}`,
          "Nota inteira de 1 a 5. 5 cumpre o critério sem inventar fatos. 1 erra ou inventa.",
          "Responda só neste formato:",
          "NOTA: N",
        ].join("\n"),
      },
    ],
  });
  const text = result.content.map((block) => (block.type === "text" ? block.text : "")).join("\n");
  const match = /NOTA:\s*([1-5])/.exec(text);
  return match ? Number(match[1]) : 1;
}

async function main() {
  const scores: { id: string; score: number }[] = [];

  for (const evalCase of cases) {
    const response = await answer(evalCase);
    const value = await score(evalCase, response);
    scores.push({ id: evalCase.id, score: value });
    console.log(`${evalCase.id}: ${value}`);
  }

  const average = scores.reduce((sum, item) => sum + item.score, 0) / scores.length;
  console.log(`Média: ${average.toFixed(2)} (mínimo ${config.evalMinScore})`);

  if (average < config.evalMinScore) {
    process.exit(1);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
