'use client';

import { useEffect } from 'react';

/**
 * Coreografia do hero (GSAP + ScrollTrigger), carregada sob demanda somente em
 * desktop com ponteiro fino e sem prefers-reduced-motion. O markup do hero
 * permanece no servidor; aqui só manipulamos os elementos via data-attributes.
 */
export default function HeroMotion() {
  useEffect(() => {
    const section = document.getElementById('inicio');
    if (!section) return;
    const pin = section.querySelector<HTMLElement>('[data-hero-pin]');
    const tilt = section.querySelector<HTMLElement>('[data-hero-tilt]');
    const shadow = section.querySelector<HTMLElement>('[data-hero-shadow]');
    const thread = section.querySelector<SVGPathElement>('[data-hero-thread]');
    const underline = section.querySelector<SVGPathElement>('[data-hero-underline]');

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (reduce || !finePointer) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      .then(([gsapModule, scrollTriggerModule]) => {
        if (disposed) return;
        const gsap = gsapModule.default;
        const { ScrollTrigger } = scrollTriggerModule;
        gsap.registerPlugin(ScrollTrigger);

        const isDesktop = window.innerWidth >= 768;
        const ctx = gsap.context(() => {
          let threadLength = 0;
          if (thread) {
            try {
              threadLength = thread.getTotalLength();
            } catch {
              threadLength = 0;
            }
          }

          const lines = gsap.utils.toArray<HTMLElement>('[data-hero-line]', section);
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

          const frameElements = gsap.utils.toArray<HTMLElement>('[data-hero-frame]', section);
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
              trigger: section,
              start: 'top top',
              end: '+=190%',
              pin: pin,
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
            scrollTl.to(
              thread,
              { strokeDashoffset: 0, duration: 0.75, ease: 'power1.inOut' },
              0.05,
            );
          }
        }, section);

        let tiltCleanup: (() => void) | undefined;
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
          const target = section;

          const onMove = (event: PointerEvent) => {
            if (event.pointerType === 'touch' || !target) return;
            const rect = target.getBoundingClientRect();
            const relX = gsap.utils.clamp(
              -1,
              1,
              ((event.clientX - rect.left) / rect.width) * 2 - 1,
            );
            const relY = gsap.utils.clamp(
              -1,
              1,
              ((event.clientY - rect.top) / rect.height) * 2 - 1,
            );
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

        cleanup = () => {
          tiltCleanup?.();
          ctx.revert();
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
