'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight, MessageCircle, X, ZoomIn } from './Icons';
import type { Product } from '@/types';
import { formatPrice, safeImageUrl } from '@/lib/format';
import { productWhatsAppUrl } from '@/lib/whatsapp';
import PurchaseLinks from './PurchaseLinks';
import ProductImage from './ProductImage';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
}

export default function ProductModal({ product, onClose }: ProductModalProps) {
  if (!product) return null;
  return <ProductModalDialog key={product.id} product={product} onClose={onClose} />;
}

const SWIPE_THRESHOLD = 48;

function ProductModalDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const closingRef = useRef(false);
  const dragRef = useRef<{ active: boolean; startX: number; startLeft: number; moved: boolean }>({
    active: false,
    startX: 0,
    startLeft: 0,
    moved: false,
  });
  const lastTapRef = useRef(0);
  const onCloseRef = useRef(onClose);

  const [current, setCurrent] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string | null>(
    product.colors[0]?.name ?? null,
  );
  const [selectedSize, setSelectedSize] = useState<string | null>(product.sizes[0] ?? null);
  const [zoomOpen, setZoomOpen] = useState(false);
  const zoomOpenRef = useRef(false);
  zoomOpenRef.current = zoomOpen;
  const zoomImageRef = useRef<HTMLImageElement>(null);
  const zoomDragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    baseX: number;
    baseY: number;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    baseX: 0,
    baseY: 0,
  });

  const images = product.images;
  const count = images.length;
  const safeImages = useMemo(() => images.filter((image) => safeImageUrl(image.url)), [images]);
  const total = safeImages.length;
  const activeImage = safeImages[Math.min(current, Math.max(total - 1, 0))] ?? null;

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    const dialog = dialogRef.current;
    const overlay = overlayRef.current;
    if (dialog && overlay && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.to([dialog, overlay], {
        opacity: 0,
        scale: 0.985,
        duration: 0.18,
        ease: 'power2.in',
        onComplete: () => onCloseRef.current(),
      });
    } else {
      onCloseRef.current();
    }
  }, []);

  // Entrada: transição FLIP-like a partir do card que abriu o modal.
  useEffect(() => {
    const dialog = dialogRef.current;
    const overlay = overlayRef.current;
    if (!dialog || !overlay) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const card = document.querySelector<HTMLElement>(`[data-product-card="${product.id}"]`);
    const to = dialog.getBoundingClientRect();
    let from = {
      x: 0,
      y: 0,
      scaleX: 1,
      scaleY: 1,
      opacity: 0,
    };
    if (card) {
      const rect = card.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0 && to.width > 0 && to.height > 0) {
        from = {
          x: rect.left + rect.width / 2 - (to.left + to.width / 2),
          y: rect.top + rect.height / 2 - (to.top + to.height / 2),
          scaleX: Math.max(0.35, Math.min(1, rect.width / to.width)),
          scaleY: Math.max(0.3, Math.min(1, rect.height / to.height)),
          opacity: 0.4,
        };
      }
    }
    const tween = gsap.fromTo(
      dialog,
      { x: from.x, y: from.y, scaleX: from.scaleX, scaleY: from.scaleY, opacity: from.opacity },
      {
        x: 0,
        y: 0,
        scaleX: 1,
        scaleY: 1,
        opacity: 1,
        duration: 0.55,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
      },
    );
    return () => {
      tween.kill();
    };
  }, [product.id]);

  // Foco, scroll travado, ESC e focus trap.
  useEffect(() => {
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.dispatchEvent(new CustomEvent('et-scroll-lock', { detail: { locked: true } }));
    closeButtonRef.current?.focus();
    closingRef.current = false;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (zoomOpenRef.current) {
          setZoomOpen(false);
          return;
        }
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
      window.dispatchEvent(new CustomEvent('et-scroll-lock', { detail: { locked: false } }));
      previousFocusRef.current?.focus();
    };
  }, [requestClose]);

  const goTo = useCallback(
    (index: number) => {
      if (total === 0) return;
      const next = ((index % total) + total) % total;
      const track = trackRef.current;
      if (track) {
        track.scrollTo({ left: next * track.clientWidth, behavior: 'smooth' });
      }
      setCurrent(next);
    },
    [total],
  );

  // Sincroniza índice com o scroll-snap via IntersectionObserver.
  useEffect(() => {
    const track = trackRef.current;
    if (!track || total <= 1) return;

    const slides = Array.from(track.querySelectorAll<HTMLElement>('[data-slide]'));
    if (slides.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let best: IntersectionObserverEntry | null = null;
        for (const entry of entries) {
          if (entry.isIntersecting && (!best || entry.intersectionRatio > best.intersectionRatio)) {
            best = entry;
          }
        }
        if (best) {
          const value = Number((best.target as HTMLElement).dataset.index);
          if (!Number.isNaN(value)) setCurrent(value);
        }
      },
      { root: track, threshold: [0.55, 0.75, 1] },
    );
    slides.forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, [total]);

  // Pré-carrega somente a próxima imagem.
  useEffect(() => {
    if (total <= 1) return;
    const nextImage = safeImages[(current + 1) % total];
    if (!nextImage) return;
    const preload = new window.Image();
    preload.src = nextImage.url;
  }, [current, safeImages, total]);

  // Navegação por teclado dentro do carrossel.
  useEffect(() => {
    if (total <= 1 || zoomOpen) return;
    const handle = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goTo(current + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goTo(current - 1);
      }
    };
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [current, goTo, total, zoomOpen]);

  // Arraste com mouse no carrossel (touch usa scroll nativo + snap).
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    if (event.button !== 0) return;
    const track = trackRef.current;
    if (!track || total <= 1) return;
    dragRef.current = {
      active: true,
      startX: event.clientX,
      startLeft: track.scrollLeft,
      moved: false,
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    const track = trackRef.current;
    const drag = dragRef.current;
    if (!track || !drag.active) return;
    const delta = event.clientX - drag.startX;
    if (Math.abs(delta) > 4) drag.moved = true;
    track.scrollLeft = drag.startLeft - delta;
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    const track = trackRef.current;
    const drag = dragRef.current;
    if (!track || !drag.active) return;
    drag.active = false;
    const delta = event.clientX - drag.startX;
    if (Math.abs(delta) > SWIPE_THRESHOLD) {
      goTo(delta < 0 ? current + 1 : current - 1);
    } else {
      goTo(current);
    }
  };

  const handleDoubleActivate = useCallback(
    (index: number) => {
      if (!safeImages[index]) return;
      goTo(index);
      setZoomOpen(true);
    },
    [goTo, safeImages],
  );

  const handleSlidePointerUp = (event: React.PointerEvent<HTMLDivElement>, index: number) => {
    if (event.pointerType === 'mouse') return;
    const now = Date.now();
    if (now - lastTapRef.current < 320) {
      lastTapRef.current = 0;
      handleDoubleActivate(index);
    } else {
      lastTapRef.current = now;
    }
  };

  // Pan da imagem ampliada (lightbox).
  useEffect(() => {
    if (!zoomOpen) return;
    const image = zoomImageRef.current;
    if (!image) return;
    gsap.fromTo(
      image,
      { scale: 1.5, opacity: 0 },
      { scale: 1.9, opacity: 1, duration: 0.3, ease: 'expo.out', clearProps: 'opacity' },
    );
    const reset = gsap.quickTo(image, 'x', { duration: 0.25, ease: 'power3.out' });
    const resetY = gsap.quickTo(image, 'y', { duration: 0.25, ease: 'power3.out' });
    const onDown = (event: PointerEvent) => {
      zoomDragRef.current = {
        active: true,
        startX: event.clientX,
        startY: event.clientY,
        baseX: Number(gsap.getProperty(image, 'x')) || 0,
        baseY: Number(gsap.getProperty(image, 'y')) || 0,
      };
      image.setPointerCapture?.(event.pointerId);
    };
    const onMove = (event: PointerEvent) => {
      const drag = zoomDragRef.current;
      if (!drag.active) return;
      const maxX = Math.max(0, image.clientWidth * 0.45);
      const maxY = Math.max(0, image.clientHeight * 0.35);
      reset(gsap.utils.clamp(-maxX, maxX, drag.baseX + (event.clientX - drag.startX)));
      resetY(gsap.utils.clamp(-maxY, maxY, drag.baseY + (event.clientY - drag.startY)));
    };
    const onUp = () => {
      zoomDragRef.current.active = false;
    };
    image.addEventListener('pointerdown', onDown);
    image.addEventListener('pointermove', onMove);
    image.addEventListener('pointerup', onUp);
    image.addEventListener('pointercancel', onUp);
    return () => {
      image.removeEventListener('pointerdown', onDown);
      image.removeEventListener('pointermove', onMove);
      image.removeEventListener('pointerup', onUp);
      image.removeEventListener('pointercancel', onUp);
      gsap.killTweensOf(image);
    };
  }, [zoomOpen]);

  const hasMarketplaces = product.marketplaces.length > 0;
  const whatsappUrl = productWhatsAppUrl(product, { color: selectedColor, size: selectedSize });
  const showCarousel = total > 1;

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6">
      <div
        ref={overlayRef}
        className="fixed inset-0 bg-et-ink/45 backdrop-blur-sm"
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
        className="relative z-10 max-h-[94svh] w-full max-w-5xl overflow-y-auto overscroll-contain rounded-t-3xl border border-et-line bg-et-bg text-et-ink shadow-[0_30px_80px_-40px_rgba(42,37,32,0.55)] sm:rounded-2xl"
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={requestClose}
          className="absolute right-3 top-3 z-30 rounded-full border border-et-line bg-et-bg/90 p-2 text-et-ink backdrop-blur transition-colors hover:bg-et-surface"
          aria-label="Fechar detalhes do produto"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Carrossel */}
          <div className="md:col-span-7 md:border-r md:border-et-line">
            <div
              className="relative bg-et-surface"
              role="region"
              aria-roledescription="carousel"
              aria-label={`Fotos de ${product.name}`}
            >
              <div
                ref={trackRef}
                tabIndex={0}
                aria-label="Fotos do produto — use as setas do teclado para navegar"
                data-cursor={showCarousel ? 'arrastar' : undefined}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                className="carousel-track flex aspect-[4/5] w-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden rounded-t-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-et-ink sm:rounded-t-none md:rounded-tl-2xl"
              >
                {safeImages.length === 0 ? (
                  <div className="relative aspect-[4/5] w-full shrink-0 snap-center">
                    <ProductImage image={null} alt={product.name} priority />
                  </div>
                ) : (
                  safeImages.map((image, index) => (
                    <div
                      key={`${image.url}-${index}`}
                      data-slide
                      data-index={index}
                      role="group"
                      aria-roledescription="slide"
                      aria-label={`${index + 1} de ${total}`}
                      className="relative aspect-[4/5] w-full shrink-0 snap-center snap-always overflow-hidden select-none"
                      onPointerUp={(event) => handleSlidePointerUp(event, index)}
                      onDoubleClick={() => {
                        if (!dragRef.current.moved) handleDoubleActivate(index);
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={image.url}
                        alt={image.alt || `${product.name} — foto ${index + 1}`}
                        width={1080}
                        height={1350}
                        draggable={false}
                        loading={index === 0 ? 'eager' : 'lazy'}
                        fetchPriority={index === 0 ? 'high' : 'auto'}
                        decoding="async"
                        className="pointer-events-none h-full w-full object-cover"
                      />
                    </div>
                  ))
                )}
              </div>

              {activeImage ? (
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-et-line bg-et-bg/90 px-3 py-2 text-[10px] font-medium uppercase tracking-widest text-et-ink backdrop-blur transition-colors hover:bg-et-surface"
                  aria-label="Ampliar foto"
                >
                  <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                  Ampliar
                </button>
              ) : null}

              {showCarousel ? (
                <>
                  <button
                    type="button"
                    onClick={() => goTo(current - 1)}
                    className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-et-line bg-et-bg/90 p-2.5 text-et-ink shadow-sm backdrop-blur transition-colors hover:bg-surface hover:bg-et-surface"
                    aria-label="Foto anterior"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => goTo(current + 1)}
                    className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-et-line bg-et-bg/90 p-2.5 text-et-ink shadow-sm backdrop-blur transition-colors hover:bg-et-surface"
                    aria-label="Próxima foto"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <p
                    aria-live="polite"
                    aria-atomic="true"
                    className="absolute left-3 top-3 z-10 rounded-full border border-et-line bg-et-bg/90 px-3 py-1.5 text-[10px] font-medium tracking-widest text-et-muted backdrop-blur"
                  >
                    {Math.min(current + 1, total)} / {total}
                  </p>
                </>
              ) : null}
            </div>

            {showCarousel ? (
              <div
                className="flex gap-2 overflow-x-auto border-t border-et-line p-3"
                aria-label="Miniaturas"
              >
                {safeImages.map((image, index) => {
                  const isActive = index === current;
                  return (
                    <button
                      key={`thumb-${image.url}-${index}`}
                      type="button"
                      onClick={() => goTo(index)}
                      aria-label={`Ir para foto ${index + 1}`}
                      aria-current={isActive ? 'true' : undefined}
                      className={`relative aspect-[4/5] w-14 shrink-0 overflow-hidden rounded-md border transition-[border-color,opacity] ${
                        isActive
                          ? 'border-et-ink opacity-100'
                          : 'border-et-line opacity-60 hover:opacity-100'
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={image.thumbUrl ?? image.url}
                        alt=""
                        aria-hidden="true"
                        width={480}
                        height={600}
                        loading="lazy"
                        decoding="async"
                        className="pointer-events-none h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          {/* Informações */}
          <div className="flex flex-col gap-5 p-6 sm:p-8 md:col-span-5 md:p-8">
            <div className="pr-10">
              <p className="text-[10px] font-medium uppercase tracking-ultra text-et-muted">
                {product.category ?? 'Malharia'}
              </p>
              <h2
                id="product-modal-title"
                className="mt-2 font-serif text-3xl font-normal leading-tight text-et-ink"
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
                        className={`min-h-10 min-w-10 rounded-full border px-3 text-xs transition-colors ${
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

            <div className="mt-auto flex flex-col gap-2.5 pt-2">
              {hasMarketplaces ? (
                <>
                  <PurchaseLinks
                    slug={product.slug}
                    marketplaces={product.marketplaces}
                    variant="modal"
                  />
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline w-full min-h-12"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Tirar dúvidas
                  </a>
                </>
              ) : (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary w-full min-h-12"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Tirar dúvidas no WhatsApp
                </a>
              )}
              <p className="text-center text-[10px] uppercase tracking-widest text-et-muted">
                Atendimento pelo WhatsApp{' '}
                {product.sizes.length === 0 ? '· tamanhos sob consulta' : ''}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox de zoom com pan */}
      {zoomOpen && activeImage ? (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-et-ink/90 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} — foto ampliada`}
          onClick={(event) => {
            if (event.target === event.currentTarget) setZoomOpen(false);
          }}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute right-4 top-4 z-10 rounded-full border border-et-bg/30 bg-et-bg/10 p-2.5 text-et-bg transition-colors hover:bg-et-bg/20"
            aria-label="Fechar foto ampliada"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={zoomImageRef}
            src={activeImage.url}
            alt={activeImage.alt || product.name}
            width={1080}
            height={1350}
            draggable={false}
            className="max-h-[88svh] max-w-full touch-none select-none object-contain"
            style={{ cursor: 'grab' }}
          />
          <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-et-bg/10 px-3 py-1.5 text-[10px] uppercase tracking-widest text-et-bg/80">
            Arraste para mover · ESC para fechar
          </p>
        </div>
      ) : null}
    </div>
  );
}
