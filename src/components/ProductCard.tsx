'use client';

import type { Product } from '@/types';
import { formatPrice } from '@/lib/format';
import { productWhatsAppUrl } from '@/lib/products';
import MarketplaceLinks from './MarketplaceLinks';
import ProductImage from './ProductImage';

interface ProductCardProps {
  product: Product;
  onOpen: (product: Product) => void;
}

export default function ProductCard({ product, onOpen }: ProductCardProps) {
  const hasMarketplaces = product.marketplaces.length > 0;
  const sizesLabel =
    product.sizes.length > 0 ? `Tamanhos: ${product.sizes.join(' · ')}` : 'Tamanhos sob consulta';

  return (
    <article className="flex h-full flex-col">
      <button
        type="button"
        onClick={() => onOpen(product)}
        className="group block w-full text-left"
        aria-label={`Ver detalhes de ${product.name}`}
      >
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-et-line bg-et-surface">
          <ProductImage
            src={product.imageUrl}
            alt={product.name}
            className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </div>
      </button>

      <div className="flex flex-1 flex-col pt-4">
        <p className="text-[10px] font-medium uppercase tracking-ultra text-et-muted">
          {product.category ?? 'Malharia'}
        </p>
        <h3 className="mt-1 font-serif text-2xl font-normal leading-tight text-et-ink">
          <button
            type="button"
            onClick={() => onOpen(product)}
            className="text-left underline-offset-4 hover:underline focus-visible:underline decoration-et-sand-deep"
          >
            {product.name}
          </button>
        </h3>

        {product.description ? (
          <p className="mt-2 text-sm leading-relaxed text-et-muted">{product.description}</p>
        ) : null}

        <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-et-line pt-3">
          <span className="text-sm font-medium text-et-ink">{formatPrice(product.priceCents)}</span>
          <span className="text-right text-[11px] text-et-muted">{sizesLabel}</span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {hasMarketplaces ? (
            <>
              <MarketplaceLinks slug={product.slug} marketplaces={product.marketplaces} />
              <a
                href={productWhatsAppUrl(product)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline px-4 py-2 text-[10px]"
              >
                WhatsApp
              </a>
            </>
          ) : (
            <a
              href={productWhatsAppUrl(product)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary px-4 py-2 text-[10px]"
            >
              Falar no WhatsApp
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
