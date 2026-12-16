-- seed.sql
-- Catálogo inicial: apenas a peça confirmada no material da marca.
-- Preço, composição, tamanhos, cores adicionais, fotos e links de marketplace
-- ficam pendentes de confirmação da Eliana Tricot.

insert into public.products (
  slug,
  name,
  category,
  description,
  composition,
  price_cents,
  colors,
  sizes,
  image_url,
  featured,
  active,
  sort_order
)
values (
  'polo-open-knit-bege-areia',
  'Polo Open Knit — Bege Areia',
  'Polos',
  'Malha vazada (open knit) com gola polo, decote V, manga curta e punhos e barra canelados. Proposta elegante-casual.',
  null,
  null,
  '[{"name":"Bege Areia","hex":"#DFC9A5"}]'::jsonb,
  '[]'::jsonb,
  null,
  true,
  true,
  0
)
on conflict (slug) do update set
  name = excluded.name,
  category = excluded.category,
  description = excluded.description,
  featured = excluded.featured,
  active = excluded.active,
  sort_order = excluded.sort_order;
