'use client';

import { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { MessageCircle } from 'lucide-react';
import { siteConfig } from '@/config/site';
import Logo from './Logo';

const HeroFabricDrape = dynamic(() => import('./HeroFabricDrape'), { ssr: false });

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-hero-reveal]',
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.09,
          delay: 0.08,
          clearProps: 'transform',
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="inicio"
      className="relative isolate scroll-mt-24 overflow-hidden border-b border-et-line bg-gradient-to-b from-et-bg via-et-bg to-et-surface/70"
    >
      <HeroFabricDrape />

      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-14 px-5 pb-20 pt-32 md:px-8 md:pb-28 md:pt-40 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p data-hero-reveal className="kicker">
            Malharia · {siteConfig.address.city} - {siteConfig.address.state}
          </p>

          <h1
            data-hero-reveal
            className="mt-6 font-serif text-5xl font-light leading-[1.02] tracking-tight text-et-ink sm:text-6xl lg:text-7xl"
          >
            Malha leve,
            <br />
            <span className="italic text-et-muted">presença serena.</span>
          </h1>

          <p
            data-hero-reveal
            className="mt-7 max-w-xl text-base leading-relaxed text-et-muted md:text-lg"
          >
            Peças em malha em tons neutros, pensadas para acompanhar o dia a dia com conforto e
            elegância. Conheça a Polo Open Knit Bege Areia e fale com a gente pelo WhatsApp.
          </p>

          <div data-hero-reveal className="mt-9 flex flex-wrap items-center gap-3">
            <a href="#catalogo" className="btn-primary">
              Ver a coleção
            </a>
            <a
              href={siteConfig.whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Falar no WhatsApp
            </a>
          </div>

          <p data-hero-reveal className="mt-6 text-[11px] uppercase tracking-widest text-et-muted">
            Atendimento pelo WhatsApp {siteConfig.phone.display}
          </p>
        </div>

        <div data-hero-reveal className="lg:col-span-5">
          <div
            aria-hidden="true"
            className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-2xl border border-et-line bg-et-surface"
          >
            <div className="pattern-waves absolute inset-0 opacity-70" />
            <Logo className="absolute left-1/2 top-1/2 h-3/5 w-3/5 -translate-x-1/2 -translate-y-1/2 text-et-sand-deep/55" />
            <div className="absolute inset-x-0 bottom-0 border-t border-et-line bg-et-bg/80 px-6 py-4 backdrop-blur-sm">
              <p className="font-serif text-lg tracking-widest text-et-ink">{siteConfig.name}</p>
              <p className="mt-1 text-[10px] uppercase tracking-ultra text-et-muted">
                Polo Open Knit · Bege Areia
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
