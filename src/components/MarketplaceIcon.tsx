import type { Marketplace } from '@/types';

/**
 * Ícones simples e próprios em SVG (traço fino), sem marcas registradas.
 */
export default function MarketplaceIcon({
  marketplace,
  className = 'h-4 w-4',
}: {
  marketplace: Marketplace;
  className?: string;
}) {
  if (marketplace === 'tiktokshop') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        className={className}
      >
        <path d="M5 8.5h14l-1 11.5H6L5 8.5Z" />
        <path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" />
        <path d="M12.2 11.6v4.2c1.5 0 2.4-.7 2.6-1.9" />
        <path d="M12.2 11.6c.9.9 1.9 1.2 3 1" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M4.8 8h14.4l.9 11.2a1 1 0 0 1-1 1.1H4.9a1 1 0 0 1-1-1.1L4.8 8Z" />
      <path d="M8.8 8V6.8a3.2 3.2 0 0 1 6.4 0V8" />
      <path d="M9 13.2c1.8 1.6 4.2 1.6 6 0" />
    </svg>
  );
}
