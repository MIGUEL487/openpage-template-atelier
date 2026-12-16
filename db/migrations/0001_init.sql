-- 0001_init.sql
-- Schema inicial do catálogo Eliana Tricot.
-- Aplicar primeiro em uma branch de migração no Neon e depois na branch principal.

create extension if not exists pgcrypto;

-- Produtos exibidos no catálogo.
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    check (slug ~ '^[a-z0-9-]{1,80}$'),
  name text not null
    check (char_length(btrim(name)) between 1 and 160),
  category text,
  description text,
  composition text,
  price_cents integer
    check (price_cents is null or price_cents >= 0),
  colors jsonb not null default '[]'::jsonb
    check (jsonb_typeof(colors) = 'array'),
  sizes jsonb not null default '[]'::jsonb
    check (jsonb_typeof(sizes) = 'array'),
  image_url text
    check (image_url is null or (image_url like '/%' and image_url not like '//%')),
  featured boolean not null default false,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_active_sort_idx
  on public.products (active, sort_order, created_at);

-- Links de marketplace de cada produto. A URL externa só é lida no servidor.
create table if not exists public.product_links (
  id bigserial primary key,
  product_id uuid not null references public.products (id) on delete cascade,
  marketplace text not null
    check (marketplace in ('mercadolivre', 'shopee')),
  url text not null
    check (url ~ '^https://' and char_length(url) <= 2048),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (product_id, marketplace)
);

create index if not exists product_links_product_active_idx
  on public.product_links (product_id, active);

-- Contagem anônima de cliques: sem IP, user-agent, cookies ou identificadores.
create table if not exists public.link_clicks (
  id bigserial primary key,
  product_id uuid not null references public.products (id) on delete cascade,
  marketplace text not null
    check (marketplace in ('mercadolivre', 'shopee')),
  clicked_at timestamptz not null default now()
);

create index if not exists link_clicks_product_idx
  on public.link_clicks (product_id, clicked_at desc);

-- Trigger simples para manter updated_at.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- Role de aplicação com privilégio mínimo (criada sem login por padrão;
-- a senha é definida fora do repositório, via Neon).
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'eliana_app') then
    create role eliana_app login nosuperuser nocreatedb nocreaterole noinherit;
  end if;
end
$$;

revoke all on schema public from eliana_app;
grant usage on schema public to eliana_app;

revoke all on table public.products, public.product_links, public.link_clicks from eliana_app;
grant select on table public.products, public.product_links to eliana_app;
grant insert on table public.link_clicks to eliana_app;

revoke all on sequence public.link_clicks_id_seq from eliana_app;
grant usage, select on sequence public.link_clicks_id_seq to eliana_app;

alter role eliana_app set default_transaction_read_only = off;
