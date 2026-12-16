import { safeImageUrl } from '@/lib/format';
import Logo from './Logo';

interface ProductImageProps {
  src: string | null;
  alt: string;
  className?: string;
  priority?: boolean;
}

/**
 * Slot de imagem do produto. Sem foto real (imageUrl nulo), renderiza um
 * placeholder em CSS com a trama e o monograma da marca.
 */
export default function ProductImage({
  src,
  alt,
  className = '',
  priority = false,
}: ProductImageProps) {
  const safeSrc = safeImageUrl(src);

  if (safeSrc) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={safeSrc}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={`${alt} — foto em breve`}
      className={`placeholder-knit relative flex h-full w-full items-center justify-center overflow-hidden ${className}`}
    >
      <Logo className="h-2/5 w-2/5 max-h-36 max-w-36 text-et-sand-deep/50" />
    </div>
  );
}
