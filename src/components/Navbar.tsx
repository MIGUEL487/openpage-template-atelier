'use client';

import { useEffect, useRef, useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { siteConfig } from '@/config/site';
import BrandLogo from './BrandLogo';

const SECTION_IDS = ['inicio', 'manifesto', 'catalogo', 'sobre', 'cuidados', 'contato'];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('inicio');
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const whatsappUrl = siteConfig.whatsappUrl();

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 24);
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id;
          visible.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        let bestId = 'inicio';
        let bestRatio = 0;
        for (const id of SECTION_IDS) {
          const ratio = visible.get(id) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }
        if (bestRatio > 0) setActiveSection(bestId);
      },
      {
        rootMargin: '-38% 0px -45% 0px',
        threshold: [0, 0.15, 0.35, 0.6, 1],
      },
    );

    for (const id of SECTION_IDS) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    const firstLink = menuRef.current?.querySelector<HTMLElement>('a, button');
    firstLink?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,box-shadow,backdrop-filter] duration-500 ${
          scrolled
            ? 'border-et-line/90 bg-et-bg/80 shadow-[0_10px_30px_-24px_rgba(42,37,32,0.45)] backdrop-blur-xl'
            : 'border-transparent bg-et-bg/60 backdrop-blur-sm'
        }`}
      >
        <div
          className={`mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 transition-[height] duration-500 md:px-8 ${
            scrolled ? 'h-[60px]' : 'h-[76px]'
          }`}
        >
          <a
            href="#inicio"
            className="group flex items-center gap-3"
            aria-label={`${siteConfig.name} — ir para o início`}
            onClick={() => setMenuOpen(false)}
          >
            <BrandLogo
              className={`transition-transform duration-500 group-hover:rotate-3 ${
                scrolled ? 'h-9 w-9' : 'h-11 w-11'
              }`}
              priority
            />
            <span className="font-serif text-xl tracking-[0.14em] text-et-ink md:text-2xl">
              {siteConfig.name}
            </span>
          </a>

          <nav className="hidden items-center gap-7 md:flex" aria-label="Navegação principal">
            {siteConfig.nav.map((item) => {
              const id = item.href.replace('#', '');
              const isActive = activeSection === id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative py-2 text-[11px] font-medium uppercase tracking-widest transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-et-sand-deep after:transition-transform after:duration-300 hover:text-et-ink ${
                    isActive
                      ? 'text-et-ink after:scale-x-100'
                      : 'text-et-muted after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-magnetic
              className="btn-primary min-h-10 px-5 py-2 text-[10px]"
              aria-label={`Falar no WhatsApp ${siteConfig.phone.display}`}
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              WhatsApp
            </a>
          </nav>

          <div className="flex items-center gap-1 md:hidden">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-et-ink transition-colors hover:bg-et-surface"
              aria-label={`Falar no WhatsApp ${siteConfig.phone.display}`}
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </a>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-et-ink transition-colors hover:bg-et-surface"
              aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={menuOpen}
              aria-controls="menu-mobile"
            >
              {menuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <div
          id="menu-mobile"
          ref={menuRef}
          className="fixed inset-x-0 bottom-0 top-[76px] z-40 flex flex-col justify-between overflow-y-auto bg-et-bg px-6 py-8 md:hidden motion-safe:animate-fade-in"
        >
          <nav className="flex flex-col gap-1" aria-label="Navegação mobile">
            {siteConfig.nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-14 items-center border-b border-et-line/70 font-serif text-3xl font-light tracking-wide text-et-ink transition-colors hover:text-et-muted"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-10 flex flex-col gap-3 border-t border-et-line pt-6">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary w-full min-h-12"
              onClick={() => setMenuOpen(false)}
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Falar no WhatsApp
            </a>
            <a
              href={siteConfig.telUrl}
              className="btn-outline w-full min-h-12"
              onClick={() => setMenuOpen(false)}
            >
              {siteConfig.phone.display}
            </a>
            <p className="text-center text-[11px] uppercase tracking-widest text-et-muted">
              {siteConfig.address.city} - {siteConfig.address.state}
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}
