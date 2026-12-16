/**
 * Única fonte de verdade para os dados do negócio (contato, endereço, URLs).
 * Não repita telefone, endereço ou nome da marca em componentes.
 */

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '');

const phone = {
  display: '+55 (35) 99204-4030',
  e164: '5535992044030', // usado em wa.me e tel:
} as const;

const address = {
  street: 'R. Padre Cornelio, 695',
  district: 'J. Bela Vista',
  city: 'Monte Sião',
  state: 'MG',
  zip: '37580-000',
  country: 'BR',
} as const;

// Derivado: usado no mapa, no link do Google Maps e no JSON-LD.
const addressLine = `${address.street}, ${address.district}, ${address.city} - ${address.state}, ${address.zip}, Brasil`;
const encodedAddress = encodeURIComponent(addressLine);

const defaultWhatsAppMessage = 'Olá! Gostaria de saber mais sobre as peças da Eliana Tricot.';

export const siteConfig = {
  name: 'Eliana Tricot',
  fullName: 'Eliana Tricot — Malharia',
  url: siteUrl,
  description:
    'Malharia em Monte Sião (MG). Conheça a Polo Open Knit Bege Areia e fale com a Eliana Tricot pelo WhatsApp.',
  locale: 'pt_BR',
  phone,
  address,

  // Campos derivados — não digitar novamente em outro lugar.
  addressLine,
  mapsEmbedUrl: `https://www.google.com/maps?q=${encodedAddress}&output=embed`,
  mapsLinkUrl: `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`,
  telUrl: `tel:+${phone.e164}`,
  whatsappUrl: (message: string = defaultWhatsAppMessage) =>
    `https://wa.me/${phone.e164}?text=${encodeURIComponent(message)}`,

  social: {
    // TODO(eliana): confirmar se o perfil do Instagram é este mesmo.
    instagram: {
      handle: '@Eliane_malhass',
      url: 'https://www.instagram.com/eliane_malhass/',
    },
  },

  nav: [
    { label: 'Início', href: '#inicio' },
    { label: 'Coleção', href: '#catalogo' },
    { label: 'Sobre', href: '#sobre' },
    { label: 'Cuidados', href: '#cuidados' },
    { label: 'Contato', href: '#contato' },
  ],
} as const;

export type SiteConfig = typeof siteConfig;
