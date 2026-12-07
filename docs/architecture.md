# Arquitetura

A página e o assistente leem a mesma base. Fato que não está em `content/knowledge/` não aparece.

```mermaid
flowchart LR
  subgraph conteudo [Base]
    MD["content/knowledge/*.md"]
  end

  subgraph pagina [Next.js]
    Page["Server Component / e /en"]
    Chat["Chat no browser"]
    Route["POST /api/chat"]
  end

  subgraph servidor [Servidor]
    Svc["prepareAnswer"]
    Embed["Embeddings"]
    Claude["Claude"]
  end

  subgraph dados [Supabase]
    Docs["documents + HNSW"]
    Match["match_documents"]
    Logs["chat_logs"]
  end

  MD --> Page
  MD --> Ingest["npm run ingest"]
  Ingest --> Embed
  Embed --> Docs
  Chat --> Route
  Route --> Svc
  Svc --> Embed
  Svc --> Match
  Match --> Docs
  Svc --> Claude
  Svc --> Logs
```

## Página

`getPageModel` lê os Markdowns no build, com `use cache`. `/` é português e `/en` é inglês. O cabeçalho troca o idioma por link e o tema por classe `dark` no `html`. Metadados, Open Graph, `sitemap.xml` e `robots.txt` saem do App Router.

O botão do currículo fica desligado até existirem os PDFs. Links marcados com `TODO: [PREENCHER]` continuam visíveis e não viram âncora inventada. "Como foi construído" aponta para `docs/architecture.md` neste repositório.

## Chat

1. A rota valida a pergunta (até 500 caracteres) e o idioma.
2. O limite é de 10 pedidos por minuto por hash de IP. Com Supabase, a contagem fica em `rate_limit_events`. Sem o banco, vale um contador na instância.
3. Salário, contratação, diversidade, nomes de clientes e tentativa de trocar o prompt recebem uma recusa pronta, sem chamar o modelo.
4. A pergunta vira embedding e `match_documents` devolve até 5 trechos acima do limiar.
5. Sem trecho, a resposta diz que a informação não está na base e indica LinkedIn ou e-mail.
6. Com trechos, o Claude responde em stream. A interface mostra o texto e chips com arquivo e seção.

Camadas: `src/app/api/chat/route.ts` → `src/server/rag/` → `src/server/repositories/`.

## O que não está ligado ainda

Os MCPs de Supabase e Vercel não estavam disponíveis na construção. A migração está no repositório para aplicar no projeto. O deploy da Vercel depende do token. O DNS espera o domínio. Ver `docs/decisions/0003-mcp.md`.
