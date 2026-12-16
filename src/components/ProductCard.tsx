'use client';

import { useEffect, useRef } from 'react';
import { MessageCircle } from './Icons';
import type { Product } from '@/types';
import { formatPrice } from '@/lib/format';
import { productWhatsAppUrl } from '@/lib/whatsapp';
import PurchaseLinks from './PurchaseLinks';
import ProductImage from './ProductImage';

interface ProductCardProps {
  product: Product;
  onOpen: (product: Product) => void;
}

export default function ProductCard({ product, onOpen }: ProductCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const hasMarketplaces = product.marketplaces.length > 0;
  const sizesLabel =
    product.sizes.length > 0 ? `Tamanhos: ${product.sizes.join(' · ')}` : 'Tamanhos sob consulta';
  const cover = product.images[0] ?? null;

  // Tilt sutil + spotlight apenas em pointer: fine e sem reduced motion.
  useEffect(() => {
    const card = cardRef.current;
    const media = mediaRef.current;
    if (!card || !media) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    import('gsap')
      .then(({ default: gsap }) => {
        if (disposed) return;
        gsap.set(media, { transformPerspective: 900, transformStyle: 'preserve-3d' });
        const rotateX = gsap.quickTo(media, 'rotationX', { duration: 0.55, ease: 'power2.out' });
        const rotateY = gsap.quickTo(media, 'rotationY', { duration: 0.55, ease: 'power2.out' });
        const y = gsap.quickTo(media, 'y', { duration: 0.55, ease: 'power2.out' });

        const onMove = (event: PointerEvent) => {
          if (event.pointerType === 'touch') return;
          const rect = card.getBoundingClientRect();
          const relX = gsap.utils.clamp(-1, 1, ((event.clientX - rect.left) / rect.width) * 2 - 1);
          const relY = gsap.utils.clamp(-1, 1, ((event.clientY - rect.top) / rect.height) * 2 - 1);
          rotateY(relX * 2.4);
          rotateX(relY * -2.2);
          y(-3);
          media.style.setProperty(
            '--spot-x',
            `${((event.clientX - rect.left) / rect.width) * 100}%`,
          );
          media.style.setProperty(
            '--spot-y',
            `${((event.clientY - rect.top) / rect.height) * 100}%`,
          );
        };
        const onLeave = () => {
          rotateX(0);
          rotateY(0);
          y(0);
        };

        card.addEventListener('pointermove', onMove, { passive: true });
        card.addEventListener('pointerleave', onLeave);
        cleanup = () => {
          card.removeEventListener('pointermove', onMove);
          card.removeEventListener('pointerleave', onLeave);
          gsap.killTweensOf(media);
        };
      })
      .catch(() => {});

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return (
    <article ref={cardRef} data-product-card={product.id} className="flex h-full flex-col">
      <button
        type="button"
        onClick={() => onOpen(product)}
        data-cursor="ver"
        className="group block w-full text-left"
        aria-label={`Ver detalhes de ${product.name}`}
      >
        <div
          ref={mediaRef}
          className="product-card-media relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-et-line bg-et-surface"
          data-reveal-image
        >
          <ProductImage
            image={cover}
            alt={product.name}
            className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
          <span className="absolute bottom-3 left-3 z-20 rounded-full border border-et-line/80 bg-et-bg/85 px-3 py-1.5 text-[10px] font-medium uppercase tracking-widest text-et-ink opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            Ver produto
          </span>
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
            className="text-left underline-offset-4 decoration-et-sand-deep hover:underline focus-visible:underline"
          >
            {product.name}
          </button>
        </h3>

        {product.description ? (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-et-muted">
            {product.description}
          </p>
        ) : null}

        <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-et-line pt-3">
          <span className="text-sm font-medium text-et-ink">{formatPrice(product.priceCents)}</span>
          <span className="text-right text-[11px] text-et-muted">{sizesLabel}</span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {hasMarketplaces ? (
            <>
              <PurchaseLinks slug={product.slug} marketplaces={product.marketplaces} />
              <a
                href={productWhatsAppUrl(product)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline min-h-11 px-4 py-2.5 text-[10px]"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Tirar dúvidas
              </a>
            </>
          ) : (
            <a
              href={productWhatsAppUrl(product)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary min-h-11 px-4 py-2.5 text-[10px]"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Tirar dúvidas no WhatsApp
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
