-- Portfolio knowledge base.
-- Apply in the Supabase SQL editor or with `supabase db push`.
-- Embeddings default to 1536 dimensions (text-embedding-3-small).
-- Changing EMBEDDING_DIMENSIONS requires a new migration.

create extension if not exists vector;

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  metadata jsonb not null default '{}'::jsonb,
  content_hash text not null unique,
  embedding vector(1536),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists documents_embedding_hnsw_idx
  on public.documents
  using hnsw (embedding vector_cosine_ops);

create table if not exists public.chat_logs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  lang text not null,
  source_files text[] not null default '{}',
  refused boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.rate_limit_events (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists rate_limit_events_ip_created_idx
  on public.rate_limit_events (ip_hash, created_at desc);

alter table public.documents enable row level security;
alter table public.chat_logs enable row level security;
alter table public.rate_limit_events enable row level security;

revoke all on table public.documents from anon, authenticated;
revoke all on table public.chat_logs from anon, authenticated;
revoke all on table public.rate_limit_events from anon, authenticated;

grant select, insert, update, delete on table public.documents to service_role;
grant select, insert on table public.chat_logs to service_role;
grant select, insert, delete on table public.rate_limit_events to service_role;

create or replace function public.match_documents(
  query_embedding vector(1536),
  match_count int default 5,
  match_threshold float default 0.35
)
returns table (
  id uuid,
  content text,
  metadata jsonb,
  similarity float
)
language sql
stable
security invoker
set search_path = public
as $$
  select
    d.id,
    d.content,
    d.metadata,
    (1 - (d.embedding <=> query_embedding))::float as similarity
  from public.documents d
  where d.embedding is not null
    and (1 - (d.embedding <=> query_embedding)) >= match_threshold
  order by d.embedding <=> query_embedding
  limit greatest(match_count, 0);
$$;

revoke all on function public.match_documents(vector(1536), int, float) from public, anon, authenticated;
grant execute on function public.match_documents(vector(1536), int, float) to service_role;
