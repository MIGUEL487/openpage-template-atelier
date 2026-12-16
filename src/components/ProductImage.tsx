import { safeImageUrl } from '@/lib/format';
import type { ProductImage as ProductImageType } from '@/types';
import BrandLogo from './BrandLogo';

interface ProductImageProps {
  image: ProductImageType | null;
  alt: string;
  className?: string;
  priority?: boolean;
  useThumb?: boolean;
  width?: number;
  height?: number;
}

/**
 * Slot de imagem do produto. Sem foto real, renderiza um placeholder em CSS
 * com a trama de malha e o monograma da marca.
 */
export default function ProductImage({
  image,
  alt,
  className = '',
  priority = false,
  useThumb = false,
  width = 1080,
  height = 1350,
}: ProductImageProps) {
  const safeSrc = safeImageUrl(useThumb ? (image?.thumbUrl ?? image?.url) : image?.url);
  const altText = (image?.alt || alt).trim();

  if (safeSrc) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={safeSrc}
        alt={altText}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        draggable={false}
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
      <BrandLogo className="h-2/5 w-2/5 max-h-36 max-w-36 opacity-60" />
    </div>
  );
}
