import type { Marketplace } from '@/types';

export const MARKETPLACES = ['tiktokshop', 'shopee'] as const satisfies readonly Marketplace[];

export const MARKETPLACE_LABEL: Record<Marketplace, string> = {
  tiktokshop: 'Comprar no TikTok Shop',
  shopee: 'Comprar na Shopee',
};

export const MARKETPLACE_SHORT_LABEL: Record<Marketplace, string> = {
  tiktokshop: 'TikTok Shop',
  shopee: 'Shopee',
};

export const SLUG_REGEX = /^[a-z0-9-]{1,80}$/;

/**
 * Allowlist de hosts oficiais por marketplace.
 * A comparação é exata no hostname já parseado pelo WHATWG URL — nunca com
 * includes()/regex sobre a string inteira.
 */
export const ALLOWED_HOSTS: Record<Marketplace, readonly string[]> = {
  tiktokshop: ['tiktok.com', 'www.tiktok.com', 'shop.tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com'],
  shopee: ['shopee.com.br', 's.shopee.com.br', 'shp.ee'],
};

export function isMarketplace(value: string): value is Marketplace {
  return (MARKETPLACES as readonly string[]).includes(value);
}

export function isValidSlug(value: string): boolean {
  return SLUG_REGEX.test(value);
}

export function isAllowedMarketplaceUrl(raw: string, marketplace: Marketplace): boolean {
  if (typeof raw !== 'string') return false;
  if (raw.length === 0 || raw.length > 2048) return false;
  if (/[\s\u0000-\u001f\u007f\\]/.test(raw)) return false;

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return false;
  }

  // Somente HTTPS, sem credenciais embutidas (user:pass@) e sem porta explícita.
  if (parsed.protocol !== 'https:') return false;
  if (parsed.username !== '' || parsed.password !== '') return false;
  if (parsed.port !== '') return false;

  const hostname = parsed.hostname.toLowerCase();
  if (hostname.length === 0 || hostname.length > 253) return false;

  // Somente ASCII (sem homógrafos/IDN) e sem labels vazios.
  if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(hostname)) {
    return false;
  }
  if (hostname.split('.').some((label) => label.startsWith('xn--'))) return false;

  return ALLOWED_HOSTS[marketplace].includes(hostname);
}
