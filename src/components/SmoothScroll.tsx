'use client';

import { useEffect, useRef } from 'react';
import type Lenis from 'lenis';

const NAV_OFFSET = -76;

/**
 * Rolagem suave (Lenis) + sincronização do ScrollTrigger, somente em desktop
 * com ponteiro fino. No toque e em prefers-reduced-motion nada é baixado nem
 * executado, e a rolagem nativa continua valendo. Componente sem markup:
 * escuta o evento global `et-scroll-lock` para pausar/retomar (modal, menu).
 */
export default function SmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (prefersReducedMotion || !finePointer) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')])
      .then(([gsapModule, scrollTriggerModule, lenisModule]) => {
        if (disposed) return;
        const gsap = gsapModule.default;
        const { ScrollTrigger } = scrollTriggerModule;
        const LenisClass = lenisModule.default;

        gsap.registerPlugin(ScrollTrigger);
        ScrollTrigger.config({ ignoreMobileResize: true });

        // Uma única atualização do ScrollTrigger, depois que fontes e imagens
        // assentam (evita refreshes repetidos durante o carregamento inicial).
        let refreshTimeout: ReturnType<typeof setTimeout> | null = null;
        const scheduleRefresh = (delay = 160) => {
          if (refreshTimeout) clearTimeout(refreshTimeout);
          refreshTimeout = setTimeout(() => ScrollTrigger.refresh(), delay);
        };
        if (document.fonts) {
          document.fonts.ready.then(() => scheduleRefresh()).catch(() => scheduleRefresh());
        }
        const onLoad = () => scheduleRefresh(0);
        window.addEventListener('load', onLoad, { once: true });
        const initialRefresh = window.setTimeout(() => scheduleRefresh(0), 700);

        const lenis = new LenisClass({
          lerp: 0.09,
          smoothWheel: true,
          syncTouch: false,
          autoResize: true,
        });
        lenisRef.current = lenis;

        // Um único loop RAF compartilhado entre Lenis e GSAP.
        const onScroll = () => ScrollTrigger.update();
        lenis.on('scroll', onScroll);

        const updateRaf = (time: number) => {
          lenis.raf(time * 1000);
        };
        gsap.ticker.add(updateRaf);
        gsap.ticker.lagSmoothing(0);

        // Rolagem suave para âncoras internas, compensando a navbar fixa.
        const handleAnchorClick = (event: MouseEvent) => {
          if (event.defaultPrevented || event.button !== 0) return;
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

          const target = event.target as HTMLElement | null;
          const anchor = target?.closest('a');
          const href = anchor?.getAttribute('href');
          if (!anchor || !href || !href.startsWith('#')) return;

          if (href === '#' || href === '#inicio' || href === '#top') {
            event.preventDefault();
            lenis.scrollTo(0, { duration: 1.1 });
            return;
          }

          const element = document.querySelector(href);
          if (element) {
            event.preventDefault();
            lenis.scrollTo(element as HTMLElement, { offset: NAV_OFFSET, duration: 1.2 });
          }
        };

        // Pausa/retomada pedida por modal ou menu mobile.
        const handleLock = (event: Event) => {
          const locked = Boolean((event as CustomEvent<{ locked?: boolean }>).detail?.locked);
          if (locked) lenis.stop();
          else lenis.start();
        };

        document.addEventListener('click', handleAnchorClick);
        window.addEventListener('et-scroll-lock', handleLock as EventListener);

        cleanup = () => {
          window.clearTimeout(initialRefresh);
          if (refreshTimeout) clearTimeout(refreshTimeout);
          window.removeEventListener('load', onLoad);
          document.removeEventListener('click', handleAnchorClick);
          window.removeEventListener('et-scroll-lock', handleLock as EventListener);
          gsap.ticker.remove(updateRaf);
          lenis.destroy();
          lenisRef.current = null;
        };
      })
      .catch(() => {});

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return null;
}
