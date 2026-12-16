'use client';

import { useEffect, useRef } from 'react';

type CursorMode = 'default' | 'hover' | 'ver' | 'arrastar';

const CURSOR_SCALE: Record<CursorMode, number> = {
  default: 1,
  hover: 2.3,
  ver: 3.7,
  arrastar: 3.9,
};

/**
 * Camada global de microinterações e revelações (desktop / pointer: fine):
 * - cursor customizado
 * - botões magnéticos
 * - revelações por seção com ScrollTrigger (linhas em máscara, imagens com
 *   clip-path, linhas decorativas desenhando, grupos com stagger)
 * GSAP e ScrollTrigger são importados sob demanda apenas aqui; em touch ou
 * prefers-reduced-motion nada é baixado nem executado.
 */
export default function MotionEffects() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const cursorBgRef = useRef<HTMLSpanElement>(null);
  const cursorLabelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      .then(([gsapModule, scrollTriggerModule]) => {
        if (disposed) return;
        const gsap = gsapModule.default;
        const { ScrollTrigger } = scrollTriggerModule;
        gsap.registerPlugin(ScrollTrigger);

        const ctx = gsap.context(() => {
          // Textos por linha em máscara.
          gsap.utils.toArray<HTMLElement>('[data-reveal-lines]').forEach((block) => {
            const inners = block.querySelectorAll<HTMLElement>('[data-reveal-line]');
            if (inners.length === 0) return;
            gsap.set(inners, { yPercent: 112 });
            gsap.to(inners, {
              yPercent: 0,
              duration: 1,
              ease: 'expo.out',
              stagger: 0.08,
              scrollTrigger: { trigger: block, start: 'top 88%', once: true },
            });
          });

          // Imagens/panéis com clip-path e leve escala.
          gsap.utils.toArray<HTMLElement>('[data-reveal-image]').forEach((element) => {
            gsap.fromTo(
              element,
              { clipPath: 'inset(9% 7% 9% 7% round 20px)', scale: 1.045 },
              {
                clipPath: 'inset(0% 0% 0% 0% round 20px)',
                scale: 1,
                duration: 1.15,
                ease: 'expo.out',
                scrollTrigger: { trigger: element, start: 'top 90%', once: true },
              },
            );
          });

          // Grupos com stagger curto.
          gsap.utils.toArray<HTMLElement>('[data-reveal-group]').forEach((group) => {
            const items = group.querySelectorAll<HTMLElement>('[data-reveal-item]');
            if (items.length === 0) return;
            gsap.fromTo(
              items,
              { y: 22, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.8,
                ease: 'power3.out',
                stagger: 0.07,
                clearProps: 'transform,opacity',
                scrollTrigger: { trigger: group, start: 'top 88%', once: true },
              },
            );
          });

          // Linhas/traços que se desenham.
          gsap.utils.toArray<HTMLElement>('[data-reveal-deco]').forEach((line) => {
            gsap.fromTo(
              line,
              { scaleX: 0 },
              {
                scaleX: 1,
                duration: 1.1,
                ease: 'expo.out',
                scrollTrigger: { trigger: line, start: 'top 92%', once: true },
              },
            );
          });
        });

        const cleanups: Array<() => void> = [() => ctx.revert()];

        // Botões magnéticos.
        let activeMagnet: HTMLElement | null = null;

        const resetMagnet = (element: HTMLElement) => {
          gsap.to(element, {
            x: 0,
            y: 0,
            duration: 0.7,
            ease: 'elastic.out(1, 0.45)',
            overwrite: 'auto',
            clearProps: 'transform',
          });
        };

        const onPointerMove = (event: PointerEvent) => {
          if (event.pointerType === 'touch') return;
          const target = (event.target as Element | null) ?? null;
          const magnet = target?.closest<HTMLElement>('[data-magnetic]') ?? null;

          if (activeMagnet && activeMagnet !== magnet) {
            resetMagnet(activeMagnet);
            activeMagnet = null;
          }
          if (magnet) {
            activeMagnet = magnet;
            const rect = magnet.getBoundingClientRect();
            const currentX = Number(gsap.getProperty(magnet, 'x')) || 0;
            const currentY = Number(gsap.getProperty(magnet, 'y')) || 0;
            const centerX = rect.left + rect.width / 2 - currentX;
            const centerY = rect.top + rect.height / 2 - currentY;
            const deltaX = event.clientX - centerX;
            const deltaY = event.clientY - centerY;
            gsap.to(magnet, {
              x: gsap.utils.clamp(-10, 10, deltaX * 0.28),
              y: gsap.utils.clamp(-10, 10, deltaY * 0.36),
              duration: 0.45,
              ease: 'power3.out',
              overwrite: 'auto',
            });
          }
        };

        const onPointerOut = (event: PointerEvent) => {
          if (!activeMagnet) return;
          const related = event.relatedTarget as Node | null;
          if (!related || !activeMagnet.contains(related)) {
            resetMagnet(activeMagnet);
            activeMagnet = null;
          }
        };

        document.addEventListener('pointermove', onPointerMove, { passive: true });
        document.addEventListener('pointerout', onPointerOut, { passive: true });
        cleanups.push(() => {
          document.removeEventListener('pointermove', onPointerMove);
          document.removeEventListener('pointerout', onPointerOut);
          if (activeMagnet) gsap.killTweensOf(activeMagnet);
        });

        // Cursor customizado.
        const cursor = cursorRef.current;
        const bg = cursorBgRef.current;
        const label = cursorLabelRef.current;
        if (cursor && bg && label) {
          const root = document.documentElement;
          root.classList.add('et-cursor-enabled');

          const quickX = gsap.quickTo(cursor, 'x', { duration: 0.32, ease: 'power3.out' });
          const quickY = gsap.quickTo(cursor, 'y', { duration: 0.32, ease: 'power3.out' });
          let mode: CursorMode = 'default';
          let visible = false;

          const setMode = (nextMode: CursorMode) => {
            if (mode === nextMode) return;
            mode = nextMode;
            const text = nextMode === 'ver' ? 'Ver' : nextMode === 'arrastar' ? 'Arrastar' : '';
            label.textContent = text;
            gsap.to(bg, {
              scale: CURSOR_SCALE[nextMode],
              duration: 0.35,
              ease: 'power3.out',
              overwrite: 'auto',
            });
            gsap.to(label, {
              opacity: text ? 1 : 0,
              duration: 0.2,
              ease: 'power2.out',
              overwrite: 'auto',
            });
          };

          const setVisible = (nextVisible: boolean) => {
            if (visible === nextVisible) return;
            visible = nextVisible;
            cursor.setAttribute('data-visible', nextVisible ? 'true' : 'false');
            gsap.to(cursor, { opacity: nextVisible ? 1 : 0, duration: 0.2, overwrite: 'auto' });
          };

          const onCursorMove = (event: PointerEvent) => {
            if (event.pointerType === 'touch') return;
            quickX(event.clientX);
            quickY(event.clientY);
            setVisible(true);

            const target = (event.target as Element | null) ?? null;
            const interactive = target?.closest(
              'a, button, input, textarea, select, summary, [role="button"], [contenteditable="true"]',
            );
            const cursorTarget = target?.closest('[data-cursor]');

            if (cursorTarget && (!interactive || interactive === cursorTarget)) {
              const value = cursorTarget.getAttribute('data-cursor');
              setMode(value === 'ver' ? 'ver' : value === 'arrastar' ? 'arrastar' : 'hover');
            } else if (interactive) {
              setMode('hover');
            } else {
              setMode('default');
            }
          };

          const onCursorLeave = () => setVisible(false);
          const onWindowBlur = () => setVisible(false);

          document.addEventListener('pointermove', onCursorMove, { passive: true });
          document.documentElement.addEventListener('pointerleave', onCursorLeave);
          window.addEventListener('blur', onWindowBlur);

          cleanups.push(() => {
            root.classList.remove('et-cursor-enabled');
            document.removeEventListener('pointermove', onCursorMove);
            document.documentElement.removeEventListener('pointerleave', onCursorLeave);
            window.removeEventListener('blur', onWindowBlur);
            gsap.killTweensOf([cursor, bg, label]);
            cursor.setAttribute('data-visible', 'false');
          });
        }

        cleanup = () => {
          cleanups.forEach((fn) => fn());
        };
      })
      .catch(() => {});

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return (
    <div ref={cursorRef} className="et-cursor" aria-hidden="true" data-visible="false">
      <span ref={cursorBgRef} className="et-cursor-bg" />
      <span ref={cursorLabelRef} className="et-cursor-label" />
    </div>
  );
}
