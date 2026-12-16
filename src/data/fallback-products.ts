import type { Product } from '@/types';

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
    imageUrl: null,
    featured: true,
    marketplaces: [],
  },
];
