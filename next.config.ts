import type { NextConfig } from 'next';

const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
];

const HERO_THUMB =
  '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-04-frente-thumb.webp';
const HERO_FULL = '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-04-frente.webp';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
      {
        // Antecipa a imagem de capa do hero (Polo Open Knit) antes mesmo do
        // HTML: no celular a miniatura, no desktop a foto completa.
        source: '/',
        headers: [
          {
            key: 'Link',
            value: `<${HERO_THUMB}>; rel=preload; as=image; fetchpriority=high; media="(max-width: 767px)", <${HERO_FULL}>; rel=preload; as=image; fetchpriority=high; media="(min-width: 768px)"`,
          },
        ],
      },
      {
        source: '/_next/static/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
};

export default nextConfig;
