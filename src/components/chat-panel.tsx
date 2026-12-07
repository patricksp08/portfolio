"use client";

import { useState } from "react";

import type { UiCopy } from "@/i18n/ui";
import type { Lang } from "@/lib/knowledge";
import { parseSseChunk } from "@/lib/sse";

type Source = { file: string; section: string; excerpt: string };
type Message =
  { role: "user"; text: string } | { role: "assistant"; text: string; sources: Source[] };

export function ChatPanel({ lang, copy }: { lang: Lang; copy: UiCopy }) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openSource, setOpenSource] = useState<string | null>(null);

  async function ask(text: string) {
    const content = text.trim();
    if (!content || pending) return;
    setPending(true);
    setError(null);
    setQuestion("");
    setMessages((current) => [
      ...current,
      { role: "user", text: content },
      { role: "assistant", text: "", sources: [] },
    ]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content, lang }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error || response.statusText);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error(response.statusText);
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const parsed = parseSseChunk(buffer);
        buffer = parsed.rest;
        for (const event of parsed.events) {
          const data = JSON.parse(event.data) as {
            text?: string;
            message?: string;
            sources?: Source[];
          };
          if (event.event === "sources" && data.sources) {
            const sources = data.sources;
            patchAssistant((current) => ({ ...current, sources }));
          } else if (event.event === "delta" && data.text) {
            const delta = data.text;
            patchAssistant((current) => ({ ...current, text: current.text + delta }));
          } else if (event.event === "error" && data.message) {
            setError(data.message);
          }
        }
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Error");
    } finally {
      setPending(false);
    }
  }

  function patchAssistant(recipe: (message: Extract<Message, { role: "assistant" }>) => Message) {
    setMessages((current) => {
      const next = [...current];
      const last = next[next.length - 1];
      if (last?.role === "assistant") next[next.length - 1] = recipe(last);
      return next;
    });
  }

  return (
    <div className="rounded-3xl border border-line bg-raised p-5 shadow-[var(--shadow)] sm:p-7">
      <p className="font-mono text-xs tracking-wide text-accent uppercase">
        {copy.assistantKicker}
      </p>
      <h2 className="mt-2 font-display text-4xl text-ink">{copy.sections.assistant}</h2>
      <p className="mt-3 max-w-2xl text-muted">{copy.assistantNote}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {copy.suggestions.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            className="rounded-full border border-line bg-chip px-3 py-1.5 text-left text-sm hover:border-accent"
            onClick={() => ask(suggestion)}
            disabled={pending}
          >
            {suggestion}
          </button>
        ))}
      </div>
      <form
        className="mt-5 grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          void ask(question);
        }}
      >
        <label htmlFor="question" className="text-sm font-medium">
          {copy.questionLabel}
        </label>
        <textarea
          id="question"
          name="question"
          value={question}
          maxLength={500}
          rows={3}
          placeholder={copy.placeholder}
          className="w-full resize-y rounded-2xl border border-line bg-bg px-4 py-3 text-ink"
          onChange={(event) => setQuestion(event.target.value)}
        />
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted">{question.length}/500</p>
          <button
            type="submit"
            className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-accent-ink disabled:opacity-60"
            disabled={pending || question.trim().length === 0}
          >
            {copy.send}
          </button>
        </div>
      </form>
      <div className="mt-6 grid gap-4" aria-live="polite">
        {messages.map((message, index) =>
          message.role === "user" ? (
            <p key={`${message.role}-${index}`} className="text-sm text-muted">
              {message.text}
            </p>
          ) : (
            <article key={`${message.role}-${index}`} className="grid gap-3">
              <p className="whitespace-pre-wrap leading-7">{message.text}</p>
              {message.sources.length > 0 ? (
                <div>
                  <h3 className="text-sm font-medium">{copy.sources}</h3>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {message.sources.map((source, sourceIndex) => {
                      const key = `${source.file}-${source.section}-${sourceIndex}`;
                      const expanded = openSource === key;
                      return (
                        <li key={key}>
                          <button
                            type="button"
                            className="rounded-full border border-line px-3 py-1 text-sm"
                            aria-expanded={expanded}
                            onClick={() => setOpenSource(expanded ? null : key)}
                          >
                            {source.file} · {source.section}
                          </button>
                          {expanded ? (
                            <p className="mt-2 max-w-xl text-sm text-muted">{source.excerpt}</p>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null}
            </article>
          ),
        )}
        {error ? <p className="text-sm text-accent">{error}</p> : null}
      </div>
    </div>
  );
}
