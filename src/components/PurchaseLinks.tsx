import { MARKETPLACE_LABEL } from '@/lib/marketplace';
import type { Marketplace } from '@/types';
import MarketplaceIcon from './MarketplaceIcon';

interface PurchaseLinksProps {
  slug: string;
  marketplaces: Marketplace[];
  variant?: 'card' | 'modal';
}

/**
 * Botões de compra disponíveis (TikTok Shop e Shopee).
 * Aponta para a rota interna /go/<slug>/<marketplace>; a URL externa nunca
 * aparece no HTML. Sem link em um marketplace, o botão correspondente não aparece.
 */
export default function PurchaseLinks({
  slug,
  marketplaces,
  variant = 'card',
}: PurchaseLinksProps) {
  if (marketplaces.length === 0) return null;

  const isModal = variant === 'modal';

  return (
    <>
      {marketplaces.map((marketplace) => (
        <a
          key={marketplace}
          href={`/go/${slug}/${marketplace}`}
          target="_blank"
          rel="noopener noreferrer"
          data-magnetic
          className={
            isModal ? 'btn-primary w-full min-h-12' : 'btn-primary min-h-11 px-4 py-2.5 text-[10px]'
          }
        >
          <MarketplaceIcon
            marketplace={marketplace}
            className={isModal ? 'h-4 w-4' : 'h-3.5 w-3.5'}
          />
          {MARKETPLACE_LABEL[marketplace]}
        </a>
      ))}
    </>
  );
}
