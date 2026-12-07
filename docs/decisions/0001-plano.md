# ADR 0001 — Plano da primeira versão

## Contexto

A landing e o assistente RAG precisam sair de um repositório vazio sem inventar fatos sobre o Patrick. A base da seção 4 do pedido é a única fonte. Itens marcados como `[PREENCHER]` continuam visíveis no código: link do Goal Tracker, outros projetos, PDFs do currículo e o domínio.

## Decisão

Uma sessão implementa o plano abaixo, seguindo as regras dos agentes. Tarefas de dificuldade alta (schema, RAG, guardrails) ficam com o modelo mais forte; texto e documentação, com o modelo menor. Nesta primeira construção o trabalho não foi partido em commits paralelos de agentes diferentes, para não divergir o schema e a página. As regras em `.cursor/rules/` passam a valer nos pedidos seguintes.

| Tarefa                                           | Urgência | Dificuldade | Modelo        |
| ------------------------------------------------ | -------- | ----------- | ------------- |
| Agentes, regras e base de conhecimento           | Alta     | Baixa       | Menor         |
| Scaffold, lint, testes e CI                      | Alta     | Média       | Intermediário |
| Schema pgvector, RLS e `match_documents`         | Alta     | Alta        | Mais forte    |
| Ingestão, `/api/chat`, prompt, rate limit, evals | Alta     | Alta        | Mais forte    |
| Landing PT/EN e chat com fontes                  | Alta     | Média       | Intermediário |
| Vitest, Playwright e revisão da página           | Média    | Média       | Intermediário |
| Workflow de deploy, Terraform do domínio         | Média    | Média       | Intermediário |
| README final, arquitetura, RAG e changelog       | Média    | Baixa       | Menor         |

## Consequências

- O site pode ir ao ar sem as chaves: a página lê os Markdowns no build; o chat responde 503 até o servidor ter as variáveis.
- Os MCPs de Supabase e Vercel não estavam disponíveis nesta sessão. O GitHub entra pelo `gh`, já autenticado. A migração fica em `supabase/migrations/` para aplicar quando o projeto existir.
- Custo de token do assistente: recusa determinística para fora de escopo e resposta pronta quando a busca volta vazia, sem chamar o Claude nesses dois casos.
