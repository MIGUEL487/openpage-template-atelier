'use client';

import { ChevronDown } from 'lucide-react';
import { MARKETPLACE_LABEL } from '@/lib/marketplace';
import type { Marketplace } from '@/types';

interface MarketplaceLinksProps {
  slug: string;
  marketplaces: Marketplace[];
  variant?: 'card' | 'modal';
}

/**
 * Botão "Ver produto": abre as opções de marketplace disponíveis.
 * Os links apontam para a rota interna /go/<slug>/<marketplace>; a URL externa
 * nunca é exposta no HTML.
 */
export default function MarketplaceLinks({
  slug,
  marketplaces,
  variant = 'card',
}: MarketplaceLinksProps) {
  if (marketplaces.length === 0) return null;

  const isModal = variant === 'modal';

  return (
    <details className="group relative">
      <summary
        className={`${
          isModal ? 'btn-primary w-full' : 'btn-outline px-4 py-2 text-[10px]'
        } cursor-pointer list-none select-none [&::-webkit-details-marker]:hidden`}
      >
        <span>Ver produto</span>
        <ChevronDown
          className="h-3.5 w-3.5 transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div
        className={`${
          isModal
            ? 'mt-3'
            : 'absolute bottom-full right-0 z-20 mb-2 w-44 shadow-sm motion-safe:animate-fade-in'
        } flex flex-col gap-2 rounded-xl border border-et-line bg-et-bg p-3`}
      >
        <span className="text-[10px] uppercase tracking-widest text-et-muted">
          Escolha onde comprar
        </span>
        {marketplaces.map((marketplace) => (
          <a
            key={marketplace}
            href={`/go/${slug}/${marketplace}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline px-4 py-2 text-[10px]"
          >
            {MARKETPLACE_LABEL[marketplace]}
          </a>
        ))}
      </div>
    </details>
  );
}
