import type { Marketplace } from '@/types';

export const MARKETPLACES = ['mercadolivre', 'shopee'] as const satisfies readonly Marketplace[];

export const MARKETPLACE_LABEL: Record<Marketplace, string> = {
  mercadolivre: 'Mercado Livre',
  shopee: 'Shopee',
};

export const SLUG_REGEX = /^[a-z0-9-]{1,80}$/;

/**
 * Allowlist de hosts oficiais dos marketplaces.
 * A comparação é feita no hostname já parseado pelo WHATWG URL — nunca com
 * includes()/regex sobre a string inteira.
 */
const ALLOWED_HOSTS = ['mercadolivre.com.br', 'meli.la', 'shopee.com.br', 'shp.ee'] as const;

export function isMarketplace(value: string): value is Marketplace {
  return (MARKETPLACES as readonly string[]).includes(value);
}

export function isValidSlug(value: string): boolean {
  return SLUG_REGEX.test(value);
}

export function isAllowedMarketplaceUrl(raw: string, options?: { allowHttp?: boolean }): boolean {
  if (typeof raw !== 'string') return false;
  if (raw.length === 0 || raw.length > 2048) return false;
  if (/[\s\u0000-\u001f\u007f]/.test(raw)) return false;

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return false;
  }

  const allowedProtocols = options?.allowHttp ? ['https:', 'http:'] : ['https:'];
  if (!allowedProtocols.includes(parsed.protocol)) return false;

  // Rejeita credenciais embutidas (user:pass@) e portas diferentes da padrão.
  if (parsed.username !== '' || parsed.password !== '') return false;
  if (parsed.port !== '' && parsed.port !== '443' && parsed.port !== '80') return false;

  const hostname = parsed.hostname.toLowerCase();
  if (hostname.length === 0 || hostname.length > 253) return false;
  // Somente ASCII (sem homógrafos/IDN) e sem labels vazios.
  if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(hostname)) {
    return false;
  }
  if (hostname.split('.').some((label) => label.startsWith('xn--'))) return false;

  return ALLOWED_HOSTS.some((allowed) => hostname === allowed || hostname.endsWith(`.${allowed}`));
}
