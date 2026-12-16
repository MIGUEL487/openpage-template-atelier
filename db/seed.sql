-- seed.sql
-- Catálogo inicial: apenas a peça confirmada no material da marca.
-- Preço, composição e tamanhos continuam pendentes de confirmação da Eliana Tricot.
-- Este arquivo pressupõe as migrações 0001 e 002 aplicadas.

insert into public.products (
  slug,
  name,
  category,
  description,
  composition,
  price_cents,
  colors,
  sizes,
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

-- Fotos da Polo Open Knit — Bege Areia, na ordem de exibição do carrossel.
delete from public.product_images
 where product_id = (select id from public.products where slug = 'polo-open-knit-bege-areia');

insert into public.product_images (product_id, url, thumb_url, alt, sort_order)
select
  p.id,
  img.url,
  replace(img.url, '.webp', '-thumb.webp'),
  img.alt,
  img.sort_order
from public.products p
cross join (
  values
    (
      '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-02-retrato.webp',
      'Polo Open Knit bege areia em retrato, com gola polo e decote V',
      0
    ),
    (
      '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-01-espelho.webp',
      'Polo Open Knit bege areia em foto de espelho',
      1
    ),
    (
      '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-04-frente.webp',
      'Polo Open Knit bege areia, vista frontal',
      2
    ),
    (
      '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-05-lateral.webp',
      'Polo Open Knit bege areia, vista lateral',
      3
    ),
    (
      '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-06-costas.webp',
      'Polo Open Knit bege areia, vista das costas',
      4
    ),
    (
      '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-03-detalhes.webp',
      'Ficha da Polo Open Knit Bege Areia: malha vazada, elegante casual',
      5
    )
) as img(url, alt, sort_order)
where p.slug = 'polo-open-knit-bege-areia';
