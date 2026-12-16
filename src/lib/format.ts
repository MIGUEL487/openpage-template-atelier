import type { ProductColor, ProductImage } from '@/types';

export function formatPrice(priceCents: number | null): string {
  if (priceCents === null) return 'Consulte';
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(
    priceCents / 100,
  );
}

const SAFE_IMAGE_PATH = /^\/products\/[a-z0-9-]+\/[a-z0-9._-]+\.webp$/;

/** Só aceita caminhos locais de fotos de produto servidos pela própria origem. */
export function safeImageUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  if (value.length > 300) return null;
  if (!SAFE_IMAGE_PATH.test(value)) return null;
  if (value.includes('..')) return null;
  return value;
}

export function parseImages(value: unknown): ProductImage[] {
  let list: unknown = value;
  if (typeof value === 'string') {
    try {
      list = JSON.parse(value);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(list)) return [];

  const images: ProductImage[] = [];
  for (const item of list) {
    if (typeof item !== 'object' || item === null) continue;
    const raw = item as { url?: unknown; thumbUrl?: unknown; thumb_url?: unknown; alt?: unknown };
    const url = safeImageUrl(raw.url);
    if (!url) continue;
    const alt =
      typeof raw.alt === 'string' ? raw.alt.replace(/[<>]/g, '').trim().slice(0, 180) : '';
    images.push({
      url,
      thumbUrl: safeImageUrl(raw.thumbUrl ?? raw.thumb_url),
      alt,
    });
    if (images.length >= 12) break;
  }
  return images;
}

const HEX_COLOR = /^#[0-9a-fA-F]{3,8}$/;

export function parseColors(value: unknown): ProductColor[] {
  if (!Array.isArray(value)) return [];
  const colors: ProductColor[] = [];
  for (const item of value) {
    if (typeof item !== 'object' || item === null) continue;
    const name = (item as { name?: unknown }).name;
    const hex = (item as { hex?: unknown }).hex;
    if (typeof name !== 'string' || typeof hex !== 'string') continue;
    const cleanName = name.trim().slice(0, 60);
    if (!cleanName || !HEX_COLOR.test(hex)) continue;
    colors.push({ name: cleanName, hex });
  }
  return colors.slice(0, 12);
}

export function parseStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, 20))
    .filter(Boolean)
    .slice(0, 20);
}
