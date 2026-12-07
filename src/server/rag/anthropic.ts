import Anthropic from "@anthropic-ai/sdk";

import { readRagConfig } from "@/server/rag/config";

export async function* streamClaude(system: string, question: string): AsyncGenerator<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set");

  const config = readRagConfig();
  const client = new Anthropic({ apiKey });
  const stream = client.messages.stream({
    model: config.anthropicModel,
    max_tokens: config.maxOutputTokens,
    system,
    messages: [{ role: "user", content: question }],
  });

  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
      yield event.delta.text;
    }
  }
}
