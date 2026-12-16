-- 002_marketplaces_tiktok_shopee.sql
-- Remove o Mercado Livre, restringe os marketplaces a TikTok Shop e Shopee,
-- mantém o histórico de cliques antigos com um marcador e adiciona a tabela
-- de imagens do produto (fotos próprias em WebP).
-- Aplicar primeiro em uma branch de migração no Neon e depois na branch principal.

begin;

-- 1. Links ativos: remove o Mercado Livre e restringe o enum.
delete from public.product_links where marketplace = 'mercadolivre';

alter table public.product_links drop constraint if exists product_links_marketplace_check;
alter table public.product_links
  add constraint product_links_marketplace_check
  check (marketplace in ('tiktokshop', 'shopee'));

-- 2. Histórico de cliques: preserva os registros antigos sem reutilizar o valor.
alter table public.link_clicks drop constraint if exists link_clicks_marketplace_check;
update public.link_clicks
   set marketplace = 'mercadolivre_removido'
 where marketplace = 'mercadolivre';
alter table public.link_clicks
  add constraint link_clicks_marketplace_check
  check (marketplace in ('tiktokshop', 'shopee', 'mercadolivre_removido'));

-- 3. Imagens do produto: apenas caminhos locais em /products/<slug>/<arquivo>.webp.
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  url text not null check (url ~ '^/products/[a-z0-9-]+/[a-z0-9._-]+\.webp$'),
  thumb_url text check (thumb_url is null or thumb_url ~ '^/products/[a-z0-9-]+/[a-z0-9._-]+\.webp$'),
  alt text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists product_images_product_idx
  on public.product_images (product_id, sort_order);

alter table public.products drop column if exists image_url;

-- 4. Role de aplicação: leitura de product_images, sem UPDATE/DELETE.
revoke all on table public.product_images from eliana_app;
grant select on table public.product_images to eliana_app;

commit;
