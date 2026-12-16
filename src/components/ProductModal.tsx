'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import type { Product } from '@/types';
import { formatPrice } from '@/lib/format';
import { productWhatsAppUrl } from '@/lib/products';
import { useLenis } from './SmoothScroll';
import MarketplaceLinks from './MarketplaceLinks';
import ProductImage from './ProductImage';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
}

export default function ProductModal({ product, onClose }: ProductModalProps) {
  if (!product) return null;
  return <ProductModalDialog key={product.id} product={product} onClose={onClose} />;
}

function ProductModalDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const { stop: stopScroll, start: startScroll } = useLenis();

  const [selectedColor, setSelectedColor] = useState<string | null>(
    product.colors[0]?.name ?? null,
  );
  const [selectedSize, setSelectedSize] = useState<string | null>(product.sizes[0] ?? null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const requestClose = useCallback(() => onCloseRef.current(), []);

  useEffect(() => {
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    stopScroll();
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        requestClose();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), summary, input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0);

      if (focusable.length === 0) {
        event.preventDefault();
        dialogRef.current.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      startScroll();
      previousFocusRef.current?.focus();
    };
  }, [requestClose, startScroll, stopScroll]);

  const hasMarketplaces = product.marketplaces.length > 0;
  const whatsappUrl = productWhatsAppUrl(product, { color: selectedColor, size: selectedSize });

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div
        className="fixed inset-0 bg-et-ink/40 backdrop-blur-sm motion-safe:animate-fade-in"
        onClick={requestClose}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
        tabIndex={-1}
        data-lenis-prevent
        className="relative z-10 max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-3xl border border-et-line bg-et-bg text-et-ink shadow-sm motion-safe:animate-dialog-in sm:rounded-2xl"
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={requestClose}
          className="absolute right-3 top-3 z-20 rounded-full border border-et-line bg-et-bg p-2 text-et-ink transition-colors hover:bg-et-surface"
          aria-label="Fechar detalhes do produto"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-3xl border-b border-et-line bg-et-surface sm:aspect-[3/4] md:col-span-5 md:aspect-auto md:min-h-[520px] md:rounded-l-2xl md:rounded-tr-none md:border-b-0 md:border-r">
            <ProductImage src={product.imageUrl} alt={product.name} priority />
          </div>

          <div className="flex flex-col gap-6 p-6 sm:p-8 md:col-span-7 md:p-10">
            <div className="pr-10">
              <p className="text-[10px] font-medium uppercase tracking-ultra text-et-muted">
                {product.category ?? 'Malharia'}
              </p>
              <h2
                id="product-modal-title"
                className="mt-2 font-serif text-3xl font-normal leading-tight text-et-ink sm:text-4xl"
              >
                {product.name}
              </h2>
              {product.description ? (
                <p className="mt-4 text-sm leading-relaxed text-et-muted">{product.description}</p>
              ) : null}
            </div>

            <dl className="grid grid-cols-1 gap-3 rounded-xl border border-et-line bg-et-surface p-4 text-sm">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-et-muted">Preço</dt>
                <dd className="font-medium text-et-ink">{formatPrice(product.priceCents)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-et-muted">Composição</dt>
                <dd className="text-right text-et-ink">{product.composition ?? 'Consulte'}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-et-muted">Tamanhos</dt>
                <dd className="text-right text-et-ink">
                  {product.sizes.length > 0 ? product.sizes.join(' · ') : 'Consulte'}
                </dd>
              </div>
            </dl>

            {product.colors.length > 0 ? (
              <fieldset>
                <legend className="text-[11px] font-medium uppercase tracking-widest text-et-muted">
                  Cor{product.colors.length > 1 ? 'es' : ''}
                </legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.colors.map((color) => {
                    const isSelected = selectedColor === color.name;
                    return (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => setSelectedColor(color.name)}
                        aria-pressed={isSelected}
                        disabled={product.colors.length === 1}
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs transition-colors ${
                          isSelected
                            ? 'border-et-ink bg-et-bg text-et-ink'
                            : 'border-et-line bg-et-bg text-et-muted hover:border-et-sand-deep'
                        } disabled:cursor-default`}
                      >
                        <span
                          className="h-4 w-4 rounded-full border border-et-line"
                          style={{ backgroundColor: color.hex }}
                          aria-hidden="true"
                        />
                        {color.name}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ) : null}

            {product.sizes.length > 1 ? (
              <fieldset>
                <legend className="text-[11px] font-medium uppercase tracking-widest text-et-muted">
                  Tamanho
                </legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const isSelected = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        aria-pressed={isSelected}
                        className={`min-w-11 rounded-full border px-4 py-2 text-xs transition-colors ${
                          isSelected
                            ? 'border-et-ink bg-et-ink text-et-bg'
                            : 'border-et-line bg-et-bg text-et-muted hover:border-et-sand-deep'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ) : null}

            <div className="mt-auto flex flex-col gap-3 border-t border-et-line pt-6">
              {hasMarketplaces ? (
                <>
                  <MarketplaceLinks
                    slug={product.slug}
                    marketplaces={product.marketplaces}
                    variant="modal"
                  />
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline w-full"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Falar no WhatsApp
                  </a>
                </>
              ) : (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary w-full"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Falar no WhatsApp
                </a>
              )}
              <p className="text-center text-[11px] text-et-muted">
                Atendimento direto com a Eliana Tricot · Monte Sião - MG
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
