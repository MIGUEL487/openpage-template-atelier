'use client';

import { useEffect, useRef, useState } from 'react';

interface KnitPoint {
  bx: number;
  by: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
}

/**
 * Trama viva do hero: grade de pontos de malha em Canvas 2D que se deforma
 * suavemente perto do cursor (mola/inércia) e relaxa ao sair.
 * - Somente pointer: fine e sem prefers-reduced-motion (touch fica sem a trama).
 * - Pausa fora da viewport/aba oculta; usa o mesmo ticker do GSAP/Lenis.
 */
export default function HeroKnitCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let spacing = 30;
    let rows = 0;
    let cols = 0;
    let points: KnitPoint[] = [];
    let inView = true;
    let elapsed = 0;
    const pointer = { x: -9999, y: -9999, active: false };

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      if (width === 0 || height === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      spacing = width < 900 ? 26 : 32;
      cols = Math.ceil(width / spacing) + 2;
      rows = Math.ceil(height / spacing) + 2;
      points = [];
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          points.push({
            bx: col * spacing - spacing / 2,
            by: row * spacing - spacing / 2,
            ox: 0,
            oy: 0,
            vx: 0,
            vy: 0,
          });
        }
      }
    };

    const draw = (_time: number, deltaTime: number) => {
      if (!inView || document.hidden || width === 0 || height === 0) return;
      elapsed += Math.min(deltaTime, 48) * 0.001;
      ctx.clearRect(0, 0, width, height);

      const radius = 170;
      const indexOf = (row: number, col: number) => row * cols + col;

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const point = points[indexOf(row, col)];
          if (!point) continue;
          const px = point.bx + point.ox;
          const py = point.by + point.oy;
          let targetX = 0;
          let targetY = 0;

          if (pointer.active) {
            const dx = px - pointer.x;
            const dy = py - pointer.y;
            const distance = Math.hypot(dx, dy);
            if (distance < radius && distance > 0.001) {
              const force = 1 - distance / radius;
              const push = force * force * 24;
              targetX += (dx / distance) * push;
              targetY += (dy / distance) * push;
            }
          } else {
            targetX = Math.sin(elapsed * 0.55 + point.bx * 0.008 + point.by * 0.011) * 2.2;
            targetY = Math.cos(elapsed * 0.45 + point.by * 0.009) * 2;
          }

          point.vx = (point.vx + (targetX - point.ox) * 0.08) * 0.86;
          point.vy = (point.vy + (targetY - point.oy) * 0.08) * 0.86;
          point.ox += point.vx;
          point.oy += point.vy;
        }
      }

      // Malha (linhas entre vizinhos).
      ctx.lineWidth = 0.75;
      ctx.strokeStyle = 'rgba(191, 160, 116, 0.13)';
      ctx.beginPath();
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const point = points[indexOf(row, col)];
          if (!point) continue;
          const x = point.bx + point.ox;
          const y = point.by + point.oy;
          if (col + 1 < cols) {
            const right = points[indexOf(row, col + 1)];
            if (right) {
              ctx.moveTo(x, y);
              ctx.lineTo(right.bx + right.ox, right.by + right.oy);
            }
          }
          if (row + 1 < rows) {
            const below = points[indexOf(row + 1, col)];
            if (below) {
              ctx.moveTo(x, y);
              ctx.lineTo(below.bx + below.ox, below.by + below.oy);
            }
          }
        }
      }
      ctx.stroke();

      // Pontos de tricô.
      for (let index = 0; index < points.length; index += 1) {
        const point = points[index];
        if (!point) continue;
        const x = point.bx + point.ox;
        const y = point.by + point.oy;
        const near = pointer.active
          ? Math.max(0, 1 - Math.hypot(x - pointer.x, y - pointer.y) / 200)
          : 0;
        ctx.beginPath();
        ctx.fillStyle = `rgba(191, 160, 116, ${0.24 + near * 0.22})`;
        ctx.arc(x, y, 1 + near * 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    build();

    const resizeObserver = new ResizeObserver(() => build());
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.01 },
    );
    intersectionObserver.observe(canvas);

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('blur', onPointerLeave);

    let disposed = false;
    let gsapLib: typeof import('gsap').default | null = null;
    import('gsap')
      .then(({ default: gsapModule }) => {
        if (disposed) return;
        gsapLib = gsapModule;
        gsapLib.ticker.add(draw);
      })
      .catch(() => {});

    return () => {
      disposed = true;
      gsapLib?.ticker.remove(draw);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-80"
    />
  );
}
