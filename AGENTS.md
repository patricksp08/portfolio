# Agentes deste repositório

Portfólio de Patrick Almeida. A fonte única de fatos é `content/knowledge/`. Se um fato não estiver lá, use o placeholder visível `TODO: [PREENCHER]`. Não invente salário, regime de contratação, dados de diversidade, nomes de clientes nem informação sigilosa.

O orquestrador divide o pedido, marca urgência e dificuldade e escolhe o modelo. A decisão fica em `docs/decisions/`.

| Dificuldade | Exemplos                                        | Modelo              |
| ----------- | ----------------------------------------------- | ------------------- |
| Baixa       | Texto, estilo, documentação, ajuste de cópia    | Menor e mais barato |
| Média       | Componentes, testes, CI, Terraform de apoio     | Intermediário       |
| Alta        | Arquitetura, RAG, schema, segurança, guardrails | Mais forte          |

| Agente         | Regra                             | Escopo                            |
| -------------- | --------------------------------- | --------------------------------- |
| Orquestrador   | `.cursor/rules/orchestrator.mdc`  | Todo pedido                       |
| Front-end      | `.cursor/rules/frontend.mdc`      | Página, acessibilidade, i18n      |
| Back-end / RAG | `.cursor/rules/backend-rag.mdc`   | Ingestão, busca, `/api/chat`      |
| Banco de dados | `.cursor/rules/database.mdc`      | Supabase, pgvector, RLS           |
| DevOps         | `.cursor/rules/devops.mdc`        | GitHub Actions, Vercel, Terraform |
| Documentação   | `.cursor/rules/documentation.mdc` | README, `docs/`, changelog        |
| Qualidade      | `.cursor/rules/quality.mdc`       | Lint, Vitest, Playwright, evals   |

Camadas do servidor: `src/app/api` (rotas) → `src/server/rag` (serviços) → `src/server/repositories` (Supabase).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
