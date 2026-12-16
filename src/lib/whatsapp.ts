import { siteConfig } from '@/config/site';
import type { Product } from '@/types';

/**
 * Mensagem de dúvida sobre um produto (client-safe, sem dependências de banco).
 */
export function productWhatsAppUrl(
  product: Product,
  options?: { color?: string | null; size?: string | null },
): string {
  const details = [
    options?.color ? `Cor: ${options.color}` : null,
    options?.size ? `Tamanho: ${options.size}` : null,
  ].filter(Boolean);

  const suffix = details.length > 0 ? ` (${details.join(', ')})` : '';
  return siteConfig.whatsappUrl(
    `Olá! Tenho interesse no ${product.name}${suffix}, visto no site da Eliana Tricot. Poderia me informar preço e disponibilidade?`,
  );
}
