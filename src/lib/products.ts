import { FALLBACK_PRODUCTS } from '@/data/fallback-products';
import { siteConfig } from '@/config/site';
import type { Marketplace, Product } from '@/types';
import { getSql } from './db';
import { parseColors, parseStringArray, safeImageUrl } from './format';
import { isMarketplace } from './marketplace';

interface ProductRow {
  id: string;
  slug: string;
  name: string;
  category: string | null;
  description: string | null;
  composition: string | null;
  price_cents: number | null;
  colors: unknown;
  sizes: unknown;
  image_url: string | null;
  featured: boolean;
  marketplaces: unknown;
}

const CATALOG_QUERY = `
  select
    p.id,
    p.slug,
    p.name,
    p.category,
    p.description,
    p.composition,
    p.price_cents,
    p.colors,
    p.sizes,
    p.image_url,
    p.featured,
    coalesce(
      array_agg(l.marketplace order by l.marketplace) filter (where l.marketplace is not null),
      '{}'
    ) as marketplaces
  from products p
  left join product_links l on l.product_id = p.id and l.active = true
  where p.active = true
  group by p.id
  order by p.sort_order asc, p.created_at asc
`;

function mapRow(row: ProductRow): Product {
  const marketplaces = Array.isArray(row.marketplaces)
    ? row.marketplaces.filter(
        (item): item is Marketplace => typeof item === 'string' && isMarketplace(item),
      )
    : [];

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    description: row.description,
    composition: row.composition,
    priceCents: typeof row.price_cents === 'number' ? row.price_cents : null,
    colors: parseColors(row.colors),
    sizes: parseStringArray(row.sizes),
    imageUrl: safeImageUrl(row.image_url),
    featured: Boolean(row.featured),
    marketplaces,
  };
}

export async function getCatalog(): Promise<Product[]> {
  const sql = getSql();
  if (!sql) return FALLBACK_PRODUCTS;

  try {
    const rows = await sql.query(CATALOG_QUERY, []);
    return (rows as ProductRow[]).map(mapRow);
  } catch (error) {
    // Log interno e genérico: sem dados pessoais e sem vazar a connection string.
    console.error(
      '[catalogo] falha ao carregar produtos:',
      error instanceof Error ? error.message : 'erro desconhecido',
    );
    return FALLBACK_PRODUCTS;
  }
}

export function productWhatsAppUrl(
  product: Product,
  options?: { color?: string | null; size?: string | null },
): string {
  const details = [
    options?.color ? `Cor: ${options.color}` : null,
    options?.size ? `Tamanho: ${options.size}` : null,
  ].filter(Boolean);

  const suffix = details.length > 0 ? ` (${details.join(', ')})` : '';
  return siteConfig.whatsappUrl(
    `Olá! Tenho interesse no ${product.name}${suffix}, visto no site da Eliana Tricot. Poderia me informar preço e disponibilidade?`,
  );
}
