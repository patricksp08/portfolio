import { z } from "zod";

import { encodeSse } from "@/lib/sse";
import type { Lang } from "@/lib/knowledge";
import { prepareAnswer } from "@/server/rag/answer";
import { readRagConfig } from "@/server/rag/config";
import { embedText } from "@/server/rag/embeddings";
import { streamClaude } from "@/server/rag/anthropic";
import { redactQuestion } from "@/server/rag/redact";
import { matchDocuments } from "@/server/repositories/documents";
import { clientIp, consumeRateLimit, hashIp, logQuestion } from "@/server/repositories/telemetry";
import { providersReady } from "@/server/supabase";

export const maxDuration = 30;

const chatRequest = z.object({
  message: z.string(),
  lang: z.enum(["pt", "en"]).optional(),
});

export async function POST(request: Request) {
  const parsed = chatRequest.safeParse(await request.json().catch(() => null));
  const lang: Lang = parsed.success && parsed.data.lang === "en" ? "en" : "pt";
  const message = parsed.success ? parsed.data.message : "";
  const config = readRagConfig();

  const plan = await prepareAnswer(
    {
      message,
      lang,
      ipHash: hashIp(clientIp(request)),
      topK: config.topK,
      threshold: config.threshold,
    },
    {
      rateLimit: consumeRateLimit,
      embed: embedText,
      match: matchDocuments,
      complete: streamClaude,
      log: (entry) => logQuestion({ ...entry, question: redactQuestion(entry.question) }),
      providersReady,
    },
  );

  if (!plan.ok) {
    const headers = new Headers();
    if (plan.retryAfterSeconds) headers.set("Retry-After", String(plan.retryAfterSeconds));
    return Response.json({ error: plan.message }, { status: plan.status, headers });
  }

  const encoder = new TextEncoder();
  const ready = plan.ready;
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(encoder.encode(encodeSse(event, data)));
      };
      try {
        if (ready.kind === "canned") {
          send("sources", { sources: ready.sources });
          send("delta", { text: ready.text });
          send("done", {});
          await plan.log(ready.text);
          return;
        }

        send("sources", { sources: ready.sources });
        let answer = "";
        for await (const text of streamClaude(ready.system, message.trim())) {
          answer += text;
          send("delta", { text });
        }
        send("done", {});
        await plan.log(answer);
      } catch (error) {
        console.error(error);
        send("error", {
          message:
            lang === "en"
              ? "The assistant failed to answer. Try again in a moment."
              : "O assistente não conseguiu responder. Tente de novo em instantes.",
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
