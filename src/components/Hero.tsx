'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MessageCircle } from 'lucide-react';
import { siteConfig } from '@/config/site';
import type { Product, ProductImage } from '@/types';
import HeroKnitCanvas from './HeroKnitCanvas';

interface HeroProps {
  product?: Product;
}

const FALLBACK_FRAMES: ProductImage[] = [
  {
    url: '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-04-frente.webp',
    thumbUrl: null,
    alt: 'Polo Open Knit bege areia, vista frontal',
  },
  {
    url: '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-05-lateral.webp',
    thumbUrl: null,
    alt: 'Polo Open Knit bege areia, vista lateral',
  },
  {
    url: '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-06-costas.webp',
    thumbUrl: null,
    alt: 'Polo Open Knit bege areia, vista das costas',
  },
];

const THREAD_PATH =
  'M 160 58 C 170 82 186 94 200 94 C 214 94 230 82 240 58 C 276 62 306 78 322 104 L 362 210 C 366 222 360 234 348 240 L 310 252 C 302 240 294 226 288 214 C 286 300 292 390 286 452 C 250 464 150 464 114 452 C 108 390 114 300 112 214 C 106 226 98 240 90 252 L 52 240 C 40 234 34 222 38 210 L 78 104 C 94 78 124 62 160 58 Z M 176 96 C 184 118 194 132 200 142 C 206 132 216 118 224 96';

const MARQUEE_ITEMS = ['Open Knit', 'Bege Areia', 'Monte Sião', 'Elegante Casual'];

function pickFrames(product?: Product): ProductImage[] {
  const images = product?.images ?? [];
  const find = (pattern: RegExp, fallback: ProductImage): ProductImage =>
    images.find((image) => pattern.test(image.url)) ?? fallback;
  return [
    find(/-(?:04-)?frente\.webp$/i, FALLBACK_FRAMES[0]!),
    find(/-(?:05-)?lateral\.webp$/i, FALLBACK_FRAMES[1]!),
    find(/-(?:06-)?costas\.webp$/i, FALLBACK_FRAMES[2]!),
  ];
}

export default function Hero({ product }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const threadRef = useRef<SVGPathElement>(null);
  const underlineRef = useRef<SVGPathElement>(null);

  const frames = pickFrames(product);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const isDesktop = window.innerWidth >= 768;

    const ctx = gsap.context(() => {
      const thread = threadRef.current;
      let threadLength = 0;
      if (thread) {
        try {
          threadLength = thread.getTotalLength();
        } catch {
          threadLength = 0;
        }
      }

      if (reduce) return;

      const lines = gsap.utils.toArray<HTMLElement>('[data-hero-line]');
      gsap.set(lines, { yPercent: 112 });

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.to(lines, { yPercent: 0, duration: 1.05, ease: 'expo.out', stagger: 0.1 }, 0.05);
      tl.fromTo(
        '[data-hero-enter]',
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.07,
          clearProps: 'transform,opacity',
        },
        0.32,
      );
      tl.fromTo(
        '[data-hero-product]',
        { y: 26, opacity: 0, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 1.1,
          ease: 'expo.out',
          clearProps: 'transform,opacity',
        },
        0.22,
      );

      const underline = underlineRef.current;
      if (underline) {
        try {
          const length = underline.getTotalLength();
          gsap.set(underline, { strokeDasharray: length, strokeDashoffset: length });
          tl.to(underline, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }, 0.62);
        } catch {
          // Sem medição de SVG: o traço permanece visível.
        }
      }

      if (thread && threadLength > 0) {
        gsap.set(thread, { strokeDasharray: threadLength, strokeDashoffset: threadLength });
      }

      const frameElements = gsap.utils.toArray<HTMLElement>('[data-hero-frame]');
      if (!isDesktop) {
        if (thread && threadLength > 0) {
          tl.to(thread, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, 0.45);
        }
        return;
      }

      if (frameElements.length > 1) {
        gsap.set(frameElements.slice(1), { autoAlpha: 0 });
      }

      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=190%',
          pin: pinRef.current,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      if (frameElements[0] && frameElements[1] && frameElements[2]) {
        scrollTl
          .to(
            frameElements[0],
            { autoAlpha: 0, scale: 1.025, duration: 0.25, ease: 'power1.inOut' },
            0.28,
          )
          .to(
            frameElements[1],
            { autoAlpha: 1, scale: 1.02, duration: 0.25, ease: 'power1.inOut' },
            0.28,
          )
          .to(
            frameElements[1],
            { autoAlpha: 0, scale: 1.03, duration: 0.25, ease: 'power1.inOut' },
            0.62,
          )
          .to(
            frameElements[2],
            { autoAlpha: 1, scale: 1.02, duration: 0.25, ease: 'power1.inOut' },
            0.62,
          );
      }

      if (thread) {
        scrollTl.to(thread, { strokeDashoffset: 0, duration: 0.75, ease: 'power1.inOut' }, 0.05);
      }

      ScrollTrigger.refresh();
    }, sectionRef);

    let tiltCleanup: (() => void) | undefined;
    if (!reduce && finePointer) {
      const tilt = tiltRef.current;
      const shadow = shadowRef.current;
      if (tilt) {
        gsap.set(tilt, { transformPerspective: 1000, transformStyle: 'preserve-3d' });
        const rotateX = gsap.quickTo(tilt, 'rotationX', { duration: 0.5, ease: 'power2.out' });
        const rotateY = gsap.quickTo(tilt, 'rotationY', { duration: 0.5, ease: 'power2.out' });
        const shadowX = shadow
          ? gsap.quickTo(shadow, 'x', { duration: 0.5, ease: 'power2.out' })
          : null;
        const shadowY = shadow
          ? gsap.quickTo(shadow, 'y', { duration: 0.5, ease: 'power2.out' })
          : null;
        const target = sectionRef.current;

        const onMove = (event: PointerEvent) => {
          if (event.pointerType === 'touch' || !target) return;
          const rect = target.getBoundingClientRect();
          const relX = gsap.utils.clamp(-1, 1, ((event.clientX - rect.left) / rect.width) * 2 - 1);
          const relY = gsap.utils.clamp(-1, 1, ((event.clientY - rect.top) / rect.height) * 2 - 1);
          rotateY(relX * 8);
          rotateX(relY * -8);
          shadowX?.(relX * -16);
          shadowY?.(relY * -8);
        };

        const onLeave = () => {
          rotateX(0);
          rotateY(0);
          shadowX?.(0);
          shadowY?.(0);
        };

        target?.addEventListener('pointermove', onMove, { passive: true });
        target?.addEventListener('pointerleave', onLeave);
        tiltCleanup = () => {
          target?.removeEventListener('pointermove', onMove);
          target?.removeEventListener('pointerleave', onLeave);
          gsap.killTweensOf([tilt, shadow].filter(Boolean));
        };
      }
    }

    return () => {
      tiltCleanup?.();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="inicio"
      className="relative isolate scroll-mt-24 border-b border-et-line bg-et-bg"
    >
      <div
        ref={pinRef}
        className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden"
      >
        <HeroKnitCanvas />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_48%_at_72%_34%,rgba(223,201,165,0.26),rgba(251,248,243,0)_72%)]"
        />

        <div className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-6 px-5 pb-4 pt-24 sm:gap-8 md:px-8 md:pb-6 md:pt-28 lg:grid-cols-12 lg:gap-10 lg:pt-32">
          <div className="lg:col-span-7">
            <p
              data-hero-enter
              className="inline-flex items-center gap-3 font-sans text-[10px] font-medium uppercase tracking-ultra text-et-muted"
            >
              Malharia · {siteConfig.address.city} - {siteConfig.address.state}
              <span className="h-px w-9 bg-et-sand-deep" aria-hidden="true" />
            </p>

            <h1 className="mt-4 font-serif text-[2.65rem] font-light leading-[0.98] tracking-tight text-et-ink sm:mt-6 sm:text-6xl lg:text-7xl">
              <span className="reveal-line">
                <span data-hero-line className="block">
                  Malha leve,
                </span>
              </span>
              <span className="reveal-line">
                <span data-hero-line className="block">
                  presença{' '}
                  <span className="relative inline-block italic text-et-muted">
                    serena
                    <svg
                      viewBox="0 0 150 12"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-2 left-0 h-3 w-full overflow-visible"
                    >
                      <path
                        ref={underlineRef}
                        d="M2 8 C 30 2, 55 12, 82 5 S 120 4, 148 8"
                        fill="none"
                        stroke="#BFA074"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  .
                </span>
              </span>
            </h1>

            <p
              data-hero-enter
              className="mt-5 max-w-lg text-sm leading-relaxed text-et-muted sm:mt-7 sm:text-base md:text-lg"
            >
              Peças em malha de toque leve e tons neutros, feitas em {siteConfig.address.city} para
              acompanhar o dia a dia com conforto e elegância. Conheça a Polo Open Knit Bege Areia.
            </p>

            <div data-hero-enter className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8">
              <a href="#catalogo" data-magnetic className="btn-primary">
                Ver a coleção
              </a>
              <a
                href={siteConfig.whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                data-magnetic
                className="btn-outline"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Falar no WhatsApp
              </a>
            </div>

            <p
              data-hero-enter
              className="mt-4 text-[10px] uppercase tracking-widest text-et-muted sm:mt-6"
            >
              Atendimento pelo WhatsApp {siteConfig.phone.display}
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="relative mx-auto w-full max-w-[250px] sm:max-w-[320px] lg:max-w-[400px]">
              <div
                data-hero-product
                className="relative mx-auto aspect-[3/4] w-full"
                style={{ perspective: '1100px' }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[6%] rounded-full bg-[radial-gradient(closest-side,rgba(223,201,165,0.5),rgba(223,201,165,0)_76%)]"
                />
                <svg
                  viewBox="0 0 400 520"
                  preserveAspectRatio="xMidYMid meet"
                  aria-hidden="true"
                  className="hero-thread pointer-events-none absolute -inset-x-[10%] -inset-y-[5%] h-[110%] w-[120%] overflow-visible"
                >
                  <path
                    ref={threadRef}
                    d={THREAD_PATH}
                    fill="none"
                    stroke="#BFA074"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="opacity-80"
                  />
                </svg>
                <div
                  ref={tiltRef}
                  className="relative h-full w-full"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <div aria-hidden="true" className="absolute inset-x-[12%] bottom-[1.5%] h-[6%]">
                    <div
                      ref={shadowRef}
                      className="mx-auto h-full w-[64%] rounded-[50%] bg-et-ink/20 blur-md"
                    />
                  </div>
                  {frames.map((frame, index) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={frame.url}
                      data-hero-frame={index}
                      src={frame.url}
                      alt={frame.alt}
                      width={692}
                      height={922}
                      draggable={false}
                      loading={index === 0 ? 'eager' : 'lazy'}
                      fetchPriority={index === 0 ? 'high' : 'auto'}
                      decoding="async"
                      className={`absolute inset-0 h-full w-full object-contain ${
                        index > 0 ? 'opacity-0' : ''
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="marquee relative overflow-hidden border-t border-et-line/80 bg-et-bg/55 py-2.5 backdrop-blur-[2px]">
          <p className="sr-only">Polo Open Knit, Bege Areia, Monte Sião, Elegante Casual.</p>
          <div className="marquee-track flex w-max" aria-hidden="true">
            {[0, 1].map((half) => (
              <div key={half} className="flex shrink-0 items-center">
                {[0, 1, 2].map((repeat) =>
                  MARQUEE_ITEMS.map((item) => (
                    <span key={`${half}-${repeat}-${item}`} className="flex items-center">
                      <span className="px-5 font-serif text-lg italic tracking-[0.12em] text-et-muted md:text-xl">
                        {item}
                      </span>
                      <span className="h-1 w-1 rotate-45 bg-et-sand-deep/70" />
                    </span>
                  )),
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
