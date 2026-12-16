import type { ProductColor } from '@/types';

export function formatPrice(priceCents: number | null): string {
  if (priceCents === null) return 'Consulte';
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(
    priceCents / 100,
  );
}

/** Só aceita caminhos locais servidos pela própria origem (nunca URL externa). */
export function safeImageUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  if (!value.startsWith('/') || value.startsWith('//')) return null;
  if (/[\s"'<>\\]/.test(value)) return null;
  return value;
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
