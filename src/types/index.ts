export type Marketplace = 'tiktokshop' | 'shopee';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductImage {
  /** Caminho local servido pela própria origem (ex.: /products/polo-open-knit-bege-areia/...webp). */
  url: string;
  /** Miniatura local opcional; quando ausente, usa a própria url. */
  thumbUrl: string | null;
  alt: string;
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
  /** Fotos do produto em ordem de exibição; lista vazia usa o placeholder CSS. */
  images: ProductImage[];
  featured: boolean;
  /** Marketplaces com link ativo. As URLs externas ficam somente no servidor (/go/...). */
  marketplaces: Marketplace[];
}
