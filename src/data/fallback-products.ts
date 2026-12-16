import type { Product, ProductImage } from '@/types';

const POLO_IMAGES: ProductImage[] = [
  {
    url: '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-02-retrato.webp',
    thumbUrl: '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-02-retrato-thumb.webp',
    alt: 'Polo Open Knit bege areia em retrato, com gola polo e decote V',
  },
  {
    url: '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-01-espelho.webp',
    thumbUrl: '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-01-espelho-thumb.webp',
    alt: 'Polo Open Knit bege areia em foto de espelho',
  },
  {
    url: '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-04-frente.webp',
    thumbUrl: '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-04-frente-thumb.webp',
    alt: 'Polo Open Knit bege areia, vista frontal',
  },
  {
    url: '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-05-lateral.webp',
    thumbUrl: '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-05-lateral-thumb.webp',
    alt: 'Polo Open Knit bege areia, vista lateral',
  },
  {
    url: '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-06-costas.webp',
    thumbUrl: '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-06-costas-thumb.webp',
    alt: 'Polo Open Knit bege areia, vista das costas',
  },
  {
    url: '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-03-detalhes.webp',
    thumbUrl: '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-03-detalhes-thumb.webp',
    alt: 'Ficha da Polo Open Knit Bege Areia: malha vazada, elegante casual',
  },
];

/**
 * Catálogo mínimo de contingência: usado apenas se DATABASE_URL não estiver
 * configurada (ex.: desenvolvimento local) ou se o banco estiver indisponível.
 * Mantenha em sincronia com db/seed.sql.
 */
export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 'fallback-polo-open-knit',
    slug: 'polo-open-knit-bege-areia',
    name: 'Polo Open Knit — Bege Areia',
    category: 'Polos',
    description:
      'Malha vazada (open knit) com gola polo, decote V, manga curta e punhos e barra canelados. Proposta elegante-casual.',
    composition: null,
    priceCents: null,
    colors: [{ name: 'Bege Areia', hex: '#DFC9A5' }],
    sizes: [],
    images: POLO_IMAGES,
    featured: true,
    marketplaces: [],
  },
];
