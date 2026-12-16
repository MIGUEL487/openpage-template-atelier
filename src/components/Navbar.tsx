'use client';

import { useEffect, useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { siteConfig } from '@/config/site';
import Logo from './Logo';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const whatsappUrl = siteConfig.whatsappUrl();

  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-et-line/80 bg-et-bg/90 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 px-5 md:px-8">
          <a
            href="#inicio"
            className="flex items-center gap-3"
            aria-label={`${siteConfig.name} — ir para o início`}
            onClick={() => setMenuOpen(false)}
          >
            <Logo className="h-9 w-9 text-et-sand-deep" />
            <span className="font-serif text-xl tracking-widest text-et-ink md:text-2xl">
              {siteConfig.name}
            </span>
          </a>

          <nav className="hidden items-center gap-7 md:flex" aria-label="Navegação principal">
            {siteConfig.nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[11px] font-medium uppercase tracking-widest text-et-muted transition-colors hover:text-et-ink"
              >
                {item.label}
              </a>
            ))}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary px-5 py-2.5 text-[10px]"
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
              className="rounded-full p-2.5 text-et-ink transition-colors hover:bg-et-surface"
              aria-label={`Falar no WhatsApp ${siteConfig.phone.display}`}
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="rounded-full p-2.5 text-et-ink transition-colors hover:bg-et-surface"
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
          className="fixed inset-x-0 bottom-0 top-[72px] z-40 flex flex-col justify-between overflow-y-auto bg-et-bg px-6 py-8 md:hidden motion-safe:animate-fade-in"
        >
          <nav className="flex flex-col gap-5" aria-label="Navegação mobile">
            {siteConfig.nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="font-serif text-3xl font-light tracking-wide text-et-ink transition-colors hover:text-et-muted"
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
              className="btn-primary w-full"
              onClick={() => setMenuOpen(false)}
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Falar no WhatsApp
            </a>
            <a
              href={siteConfig.telUrl}
              className="btn-outline w-full"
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
