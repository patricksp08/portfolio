"use client";

import Link from "next/link";
import { useState, type MouseEvent } from "react";

import type { Lang } from "@/lib/knowledge";
import type { UiCopy } from "@/i18n/ui";

const NAV = [
  ["experience", "experiencia"],
  ["ai", "ia"],
  ["skills", "competencias"],
  ["projects", "projetos"],
  ["assistant", "assistente"],
  ["education", "formacao"],
  ["contact", "contato"],
] as const;

export function SiteHeader({ lang, copy }: { lang: Lang; copy: UiCopy }) {
  const [open, setOpen] = useState(false);

  function bindThemeButton(button: HTMLButtonElement | null) {
    if (!button) return;
    button.setAttribute(
      "aria-pressed",
      String(document.documentElement.classList.contains("dark")),
    );
  }

  function toggleTheme(event: MouseEvent<HTMLButtonElement>) {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
    event.currentTarget.setAttribute("aria-pressed", String(next));
  }

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur">
      <a href="#conteudo" className="skip-link">
        {copy.skip}
      </a>
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <a href="#topo" className="font-display text-lg text-ink">
          Patrick Almeida
        </a>
        <nav aria-label={copy.primaryNav} className="hidden items-center gap-4 lg:flex">
          {NAV.map(([key, id]) => (
            <a key={id} href={`#${id}`} className="text-sm text-muted hover:text-ink">
              {copy.nav[key]}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <div
            className="flex rounded-full border border-line p-0.5 text-sm"
            aria-label={copy.languageLabel}
          >
            <Link
              href="/"
              hrefLang="pt-BR"
              aria-current={lang === "pt" ? "page" : undefined}
              className={
                lang === "pt"
                  ? "rounded-full bg-accent px-2.5 py-1 text-accent-ink"
                  : "rounded-full px-2.5 py-1 text-muted"
              }
            >
              PT
            </Link>
            <Link
              href="/en"
              hrefLang="en"
              aria-current={lang === "en" ? "page" : undefined}
              className={
                lang === "en"
                  ? "rounded-full bg-accent px-2.5 py-1 text-accent-ink"
                  : "rounded-full px-2.5 py-1 text-muted"
              }
            >
              EN
            </Link>
          </div>
          <button
            type="button"
            className="rounded-full border border-line px-3 py-1 text-sm"
            ref={bindThemeButton}
            onClick={toggleTheme}
          >
            {copy.theme}
          </button>
          <button
            type="button"
            className="rounded-full border border-line px-3 py-1 text-sm lg:hidden"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            Menu
          </button>
        </div>
      </div>
      {open ? (
        <nav className="border-t border-line px-5 py-3 lg:hidden" aria-label={copy.primaryNav}>
          <ul className="grid gap-2">
            {NAV.map(([key, id]) => (
              <li key={id}>
                <a href={`#${id}`} className="block py-1" onClick={() => setOpen(false)}>
                  {copy.nav[key]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
