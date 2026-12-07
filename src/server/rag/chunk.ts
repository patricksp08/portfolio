import { createHash } from "node:crypto";

import type { KnowledgeDoc } from "@/lib/knowledge";

const TARGET_MAX = 500;
const OVERLAP_TOKENS = 50;

export type ChunkDraft = {
  content: string;
  contentHash: string;
  metadata: {
    file: string;
    title: string;
    section: string;
    lang: string;
    tags: string[];
  };
};

export function estimateTokens(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return Math.ceil(trimmed.length / 4);
}

export function contentHash(input: {
  file: string;
  section: string;
  lang: string;
  content: string;
}): string {
  return createHash("sha256")
    .update([input.lang, input.file, input.section, input.content].join("\n"), "utf8")
    .digest("hex");
}

export function chunkDocument(doc: KnowledgeDoc): ChunkDraft[] {
  return doc.sections.flatMap((section) => {
    const body = [...section.paragraphs, ...section.bullets.map((bullet) => `- ${bullet}`)].join(
      "\n\n",
    );
    return chunkBody(body).map((content) => {
      const metadata = {
        file: doc.file,
        title: doc.title,
        section: section.heading,
        lang: doc.lang,
        tags: doc.tags,
      };
      return {
        content,
        contentHash: contentHash({
          file: metadata.file,
          section: metadata.section,
          lang: metadata.lang,
          content,
        }),
        metadata,
      };
    });
  });
}

export function chunkBody(body: string): string[] {
  const trimmed = body.trim();
  if (!trimmed) return [];
  if (estimateTokens(trimmed) <= TARGET_MAX) return [trimmed];

  const units = trimmed
    .split(/\n\n+/)
    .flatMap((paragraph) => splitOversized(paragraph.trim()))
    .filter(Boolean);
  const chunks: string[] = [];
  let current = "";

  const push = () => {
    const text = current.trim();
    if (!text) return;
    chunks.push(text);
    current = overlapText(text);
  };

  for (const unit of units) {
    const next = current ? `${current}\n\n${unit}` : unit;
    if (current && estimateTokens(next) > TARGET_MAX) {
      push();
      current = `${current}\n\n${unit}`.trim();
    } else {
      current = next;
    }
    while (estimateTokens(current) > TARGET_MAX) {
      push();
    }
  }

  const tail = current.trim();
  if (tail) {
    if (chunks.length > 0 && estimateTokens(tail) <= OVERLAP_TOKENS) {
      chunks[chunks.length - 1] = `${chunks[chunks.length - 1]}\n\n${tail}`;
    } else {
      chunks.push(tail);
    }
  }

  return chunks;
}

export function planSync(existingHashes: string[], nextHashes: string[]) {
  const existing = new Set(existingHashes);
  const next = new Set(nextHashes);
  return {
    upsert: [...next].filter((hash) => !existing.has(hash)),
    remove: [...existing].filter((hash) => !next.has(hash)),
  };
}

function splitOversized(text: string): string[] {
  if (!text) return [];
  if (estimateTokens(text) <= TARGET_MAX) return [text];

  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  if (
    sentences.length > 1 &&
    sentences.every((sentence) => estimateTokens(sentence) <= TARGET_MAX)
  ) {
    return sentences;
  }

  const words = text.split(/\s+/);
  const units: string[] = [];
  let bucket: string[] = [];
  let tokens = 0;
  for (const word of words) {
    const wordTokens = estimateTokens(`${word} `);
    if (tokens + wordTokens > 400 && bucket.length > 0) {
      units.push(bucket.join(" "));
      bucket = [];
      tokens = 0;
    }
    bucket.push(word);
    tokens += wordTokens;
  }
  if (bucket.length > 0) units.push(bucket.join(" "));
  return units;
}

function overlapText(text: string): string {
  const targetChars = OVERLAP_TOKENS * 4;
  if (text.length <= targetChars) return text;
  const slice = text.slice(-targetChars);
  const space = slice.indexOf(" ");
  return (space === -1 ? slice : slice.slice(space + 1)).trim();
}
