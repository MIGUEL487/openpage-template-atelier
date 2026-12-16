'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * Efeito único de Three.js do site: uma trama de ondas suaves ao fundo do Hero.
 * - Carregado com next/dynamic (ssr: false) e three importado sob demanda.
 * - Desativado em prefers-reduced-motion, telas pequenas e dispositivos fracos.
 * - Pausado fora da viewport e com a aba oculta; um único loop via gsap.ticker.
 */
export default function HeroFabricDrape() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.innerWidth < 1024) return;

    const navigatorWithHints = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    if ((navigatorWithHints.hardwareConcurrency ?? 8) <= 4) return;
    if ((navigatorWithHints.deviceMemory ?? 8) <= 4) return;
    if (navigatorWithHints.connection?.saveData) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    void (async () => {
      try {
        const THREE = await import('three');
        if (cancelled || !hostRef.current) return;

        const renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: false,
          powerPreference: 'low-power',
        });
        renderer.setClearColor(0x000000, 0);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.domElement.style.position = 'absolute';
        renderer.domElement.style.inset = '0';
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
        camera.position.z = 2;

        const geometry = new THREE.PlaneGeometry(2, 1.25, 40, 20);
        const uTime = { value: 0 };
        const material = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          uniforms: {
            uTime,
            uColor: { value: new THREE.Color('#BFA074') },
          },
          vertexShader: /* glsl */ `
            uniform float uTime;
            varying vec2 vUv;
            void main() {
              vUv = uv;
              vec3 p = position;
              p.x += sin(p.y * 3.0 + uTime * 0.30) * 0.035;
              p.y += sin(p.x * 2.4 + uTime * 0.22) * 0.020;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
            }
          `,
          fragmentShader: /* glsl */ `
            precision mediump float;
            uniform float uTime;
            uniform vec3 uColor;
            varying vec2 vUv;
            void main() {
              vec2 uv = vUv;
              float wobble = sin(uv.x * 4.5 + uTime * 0.25) * 0.055
                           + sin(uv.y * 3.2 - uTime * 0.18) * 0.030;
              float v = uv.y + wobble;
              float cell = abs(fract(v * 11.0) - 0.5);
              float line = 1.0 - smoothstep(0.02, 0.10, cell);
              float breath = 0.55 + 0.45 * sin(uv.x * 5.0 + uTime * 0.30);
              float edge = smoothstep(0.0, 0.22, uv.x) * (1.0 - smoothstep(0.78, 1.0, uv.x));
              float alpha = line * breath * edge * 0.10;
              gl_FragColor = vec4(uColor, alpha);
            }
          `,
        });

        const mesh = new THREE.Mesh(geometry, material);
        scene.add(mesh);

        const resize = () => {
          const width = host.clientWidth;
          const height = host.clientHeight;
          if (width === 0 || height === 0) return;
          renderer.setSize(width, height, false);
          const aspect = width / height;
          const planeAspect = 2 / 1.25;
          mesh.scale.set(
            aspect > planeAspect ? aspect / planeAspect : 1,
            aspect > planeAspect ? 1 : planeAspect / aspect,
            1,
          );
        };
        resize();

        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(host);

        let inView = true;
        const intersectionObserver = new IntersectionObserver(
          (entries) => {
            inView = entries[0]?.isIntersecting ?? false;
          },
          { threshold: 0.01 },
        );
        intersectionObserver.observe(host);

        // Usa o ticker do GSAP (mesmo loop RAF do Lenis) e pausa fora da viewport.
        const renderFrame = (_time: number, deltaTime: number) => {
          if (!inView || document.hidden) return;
          uTime.value += Math.min(deltaTime, 50) * 0.001;
          renderer.render(scene, camera);
        };
        gsap.ticker.add(renderFrame);
        renderer.render(scene, camera);

        cleanup = () => {
          gsap.ticker.remove(renderFrame);
          resizeObserver.disconnect();
          intersectionObserver.disconnect();
          geometry.dispose();
          material.dispose();
          renderer.dispose();
          renderer.forceContextLoss();
          renderer.domElement.remove();
        };
      } catch {
        // WebGL indisponível ou bloqueado: o Hero permanece com o fundo claro em CSS.
      }
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden [mask-image:linear-gradient(to_bottom,black_55%,transparent)]"
    />
  );
}
