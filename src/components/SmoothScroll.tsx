'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

interface LenisContextType {
  scrollTo: (
    target: string | number | HTMLElement,
    options?: { offset?: number; immediate?: boolean; duration?: number },
  ) => void;
  stop: () => void;
  start: () => void;
}

const LenisContext = createContext<LenisContextType>({
  scrollTo: () => {},
  stop: () => {},
  start: () => {},
});

export const useLenis = () => useContext(LenisContext);

const NAV_OFFSET = -76;

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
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

    let refreshTimeout: ReturnType<typeof setTimeout> | null = null;
    const scheduleRefresh = () => {
      if (refreshTimeout) clearTimeout(refreshTimeout);
      refreshTimeout = setTimeout(() => ScrollTrigger.refresh(), 160);
    };

    if (document.fonts) {
      document.fonts.ready.then(scheduleRefresh).catch(scheduleRefresh);
    }
    window.addEventListener('load', scheduleRefresh, { once: true });
    const initialRefresh = window.setTimeout(() => ScrollTrigger.refresh(), 300);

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

    document.addEventListener('click', handleAnchorClick);

    return () => {
      window.clearTimeout(initialRefresh);
      if (refreshTimeout) clearTimeout(refreshTimeout);
      document.removeEventListener('click', handleAnchorClick);
      gsap.ticker.remove(updateRaf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = useCallback<LenisContextType['scrollTo']>((target, options) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, options);
      return;
    }
    if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: 'auto' });
      return;
    }
    const element =
      typeof target === 'string'
        ? document.querySelector(target)
        : target instanceof HTMLElement
          ? target
          : null;
    element?.scrollIntoView({ behavior: 'auto' });
  }, []);

  const stop = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  const value = useMemo(() => ({ scrollTo, stop, start }), [scrollTo, stop, start]);

  return <LenisContext.Provider value={value}>{children}</LenisContext.Provider>;
}
