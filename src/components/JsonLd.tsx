import { siteConfig } from '@/config/site';

export function buildStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ClothingStore',
    name: siteConfig.name,
    alternateName: siteConfig.fullName,
    url: siteConfig.url,
    image: `${siteConfig.url}/og-image.png`,
    telephone: `+${siteConfig.phone.e164}`,
    sameAs: [siteConfig.social.instagram.url],
    address: {
      '@type': 'PostalAddress',
      streetAddress: siteConfig.address.street,
      addressLocality: siteConfig.address.city,
      addressRegion: siteConfig.address.state,
      postalCode: siteConfig.address.zip,
      addressCountry: siteConfig.address.country,
    },
  };
}

/**
 * JSON-LD com dados exclusivamente estáticos de siteConfig (nunca do banco).
 * Renderizado via children (sem dangerouslySetInnerHTML); "<" é escapado.
 */
export default function JsonLd({ nonce }: { nonce?: string }) {
  const json = JSON.stringify(buildStructuredData()).replace(/</g, '\\u003c');
  return (
    <script type="application/ld+json" nonce={nonce} suppressHydrationWarning>
      {json}
    </script>
  );
}
