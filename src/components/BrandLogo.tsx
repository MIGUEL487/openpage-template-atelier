/**
 * Logo bege sólida (#DEC8A5) em PNG transparente (1056×1056).
 * É decorativa: alt vazio e aria-hidden, pois o nome ao lado carrega a informação.
 * Sem filtros CSS e sem variantes escuras.
 */
export default function BrandLogo({
  className = 'h-10 w-10',
  priority = false,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/brand/logo-bege-1056.png"
      alt=""
      aria-hidden="true"
      width={1056}
      height={1056}
      draggable={false}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      className={`shrink-0 select-none object-contain ${className}`}
    />
  );
}
