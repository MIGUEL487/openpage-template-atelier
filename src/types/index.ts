export type Marketplace = 'mercadolivre' | 'shopee';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string | null;
  description: string | null;
  composition: string | null;
  priceCents: number | null;
  colors: ProductColor[];
  sizes: string[];
  /** Caminho local (ex.: /images/products/polo.jpg) ou null para usar o placeholder. */
  imageUrl: string | null;
  featured: boolean;
  /** Marketplaces com link ativo. As URLs externas ficam somente no servidor (/go/...). */
  marketplaces: Marketplace[];
}
