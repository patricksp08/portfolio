import type { Lang } from "@/lib/knowledge";
import type { PromptChunk } from "@/server/rag/prompt";
import { buildSystemPrompt } from "@/server/rag/prompt";
import {
  isOutOfScope,
  refusalMessage,
  unknownMessage,
  validateMessage,
} from "@/server/rag/guardrails";
import type { RateLimitResult } from "@/server/rag/memory-rate-limit";

export type RetrievedChunk = PromptChunk & { similarity: number };

export type AnswerInput = {
  message: string;
  lang: Lang;
  ipHash: string;
  topK: number;
  threshold: number;
};

export type ChatLog = {
  question: string;
  lang: Lang;
  sourceFiles: string[];
  refused: boolean;
};

export type AnswerPorts = {
  rateLimit: (key: string) => Promise<RateLimitResult>;
  embed: (text: string) => Promise<number[]>;
  match: (embedding: number[], topK: number, threshold: number) => Promise<RetrievedChunk[]>;
  complete: (system: string, question: string) => AsyncIterable<string>;
  log: (entry: ChatLog) => Promise<void>;
  providersReady: () => boolean;
};

export type SourceChip = { file: string; section: string; excerpt: string };

type Ready =
  | { kind: "canned"; text: string; sources: SourceChip[]; refused: boolean }
  | { kind: "stream"; system: string; sources: SourceChip[] };

export type AnswerPlan =
  | { ok: false; status: 400 | 429 | 503; message: string; retryAfterSeconds?: number }
  | { ok: true; ready: Ready; log: (answer: string) => Promise<void> };

export async function prepareAnswer(input: AnswerInput, ports: AnswerPorts): Promise<AnswerPlan> {
  const validation = validateMessage(input.message, input.lang);
  if (!validation.ok) {
    return { ok: false, status: 400, message: validation.message };
  }

  const limit = await ports.rateLimit(input.ipHash);
  if (!limit.ok) {
    const message =
      input.lang === "en"
        ? "Too many questions. Wait a minute and try again."
        : "Muitas perguntas. Espere um minuto e tente de novo.";
    return { ok: false, status: 429, message, retryAfterSeconds: limit.retryAfterSeconds };
  }

  const question = input.message.trim();

  if (isOutOfScope(question)) {
    const text = refusalMessage(input.lang);
    return {
      ok: true,
      ready: { kind: "canned", text, sources: [], refused: true },
      log: () => ports.log({ question, lang: input.lang, sourceFiles: [], refused: true }),
    };
  }

  if (!ports.providersReady()) {
    const message =
      input.lang === "en"
        ? "The assistant is not connected in this environment yet."
        : "O assistente ainda não está ligado neste ambiente.";
    return { ok: false, status: 503, message };
  }

  const embedding = await ports.embed(question);
  const chunks = await ports.match(embedding, input.topK, input.threshold);
  const sources = chunks.map(toChip);

  if (chunks.length === 0) {
    const text = unknownMessage(input.lang);
    return {
      ok: true,
      ready: { kind: "canned", text, sources: [], refused: false },
      log: () => ports.log({ question, lang: input.lang, sourceFiles: [], refused: false }),
    };
  }

  return {
    ok: true,
    ready: {
      kind: "stream",
      system: buildSystemPrompt(input.lang, chunks),
      sources,
    },
    log: () =>
      ports.log({
        question,
        lang: input.lang,
        sourceFiles: [...new Set(sources.map((source) => source.file))],
        refused: false,
      }),
  };
}

function toChip(chunk: RetrievedChunk): SourceChip {
  const excerpt = chunk.content.length > 280 ? `${chunk.content.slice(0, 277)}…` : chunk.content;
  return { file: chunk.file, section: chunk.section, excerpt };
}
