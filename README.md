# Portfólio de Patrick Almeida

Landing page em português e inglês com um assistente que responde sobre a carreira do Patrick. As respostas usam só os Markdowns de `content/knowledge/`, com a fonte de cada trecho.

Stack: Next.js (App Router), React, TypeScript, Tailwind CSS, rotas de API no Node, Supabase com pgvector, Claude e embeddings configuráveis. Deploy previsto na Vercel. CI no GitHub Actions. DNS opcional com Terraform em `infra/`.

## Rodar localmente

```bash
npm install
cp .env.example .env.local
npm run dev
```

A página abre em [http://localhost:3000](http://localhost:3000). A versão em inglês fica em `/en`. Sem as chaves, a página funciona e o chat responde que o assistente ainda não está ligado. Perguntas fora de escopo (salário, nomes de clientes) são recusadas mesmo sem chave.

Preencha no `.env.local`, nunca no cliente:

- `ANTHROPIC_API_KEY`
- `EMBEDDINGS_API_KEY`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

O modelo do Claude e o modelo de embeddings estão em `.env.example`. O padrão de embedding é `text-embedding-3-small` (1536 dimensões). Para a Voyage, use `EMBEDDINGS_PROVIDER=voyage` e uma base compatível. Se a dimensão mudar, crie outra migração: a coluna é `vector(1536)`.

## Base e reindexação

1. Crie um projeto no Supabase e rode `supabase/migrations/20261207120000_documents.sql` no SQL editor, ou com a CLI (`supabase db push`) quando o projeto estiver ligado. A migração liga o pgvector, cria `documents`, `chat_logs` e `rate_limit_events`, o índice HNSW e a função `match_documents`. RLS fica ligado e a chave anônima não lê essas tabelas.
2. `npm run ingest` lê `content/knowledge/`, divide por seção (300 a 500 tokens, 50 de sobreposição) e grava só o que mudou. Trechos que saíram da base são apagados.

O workflow `.github/workflows/ingest.yml` roda no `main` quando a base muda, se os secrets existirem.

## Testes

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
npm run eval
```

`npm run eval` faz as perguntas de `evals/perguntas.json` e pede ao Claude uma nota de fidelidade. O processo sai com erro se a média ficar abaixo de `RAG_EVAL_MIN_SCORE` (padrão 4). Sem as chaves, o job de eval do CI é ignorado; com as chaves, nota baixa quebra o CI.

## Deploy

O alvo é a Vercel. Nesta máquina não havia CLI nem MCP da Vercel autenticados, então o projeto ainda não foi criado lá. Com o token:

```bash
npx vercel link
npx vercel env add ANTHROPIC_API_KEY
npx vercel env add EMBEDDINGS_API_KEY
npx vercel env add SUPABASE_URL
npx vercel env add SUPABASE_SERVICE_ROLE_KEY
npx vercel --prod
```

Defina também `NEXT_PUBLIC_SITE_URL` com a URL pública. O domínio está `TODO: [PREENCHER]`. O módulo em `infra/` só cria DNS na Route 53 quando `domain` e `zone_id` forem preenchidos. O workflow `.github/workflows/deploy.yml` publica pela CLI quando `VERCEL_TOKEN`, `VERCEL_ORG_ID` e `VERCEL_PROJECT_ID` estiverem nos secrets do GitHub.

## O que ainda está em aberto

- Link do Goal Tracker, outros projetos e o repositório deste portfólio na base: `TODO: [PREENCHER]`
- PDFs do currículo: `public/cv/patrick-almeida-pt.pdf` e `public/cv/patrick-almeida-en.pdf`
- Domínio

Não entram no site nem nas respostas: pretensão salarial, salário, regime de contratação, dados de diversidade, nomes de clientes e informação sigilosa das empresas.

## Mapa

- `AGENTS.md` e `.cursor/rules/`: orquestrador e agentes especialistas
- `docs/architecture.md`: fluxo da página e do RAG
- `docs/rag.md`: chunking, busca, prompt e avaliação
- `docs/decisions/`: ADRs
