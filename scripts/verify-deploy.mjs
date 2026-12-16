#!/usr/bin/env node
/**
 * Verificação pós-deploy (preview ou produção).
 * Uso: node scripts/verify-deploy.mjs <URL>
 * Confere status, headers de segurança, CSP com nonce, robots, sitemap,
 * manifest, OG image, logo bege, /privacidade, catálogo e /go.
 */

const baseUrl = process.argv[2];
if (!baseUrl) {
  console.error('Uso: node scripts/verify-deploy.mjs <URL>');
  process.exit(2);
}

const url = baseUrl.replace(/\/+$/, '');
let failures = 0;

function check(name, condition, detail = '') {
  const status = condition ? 'OK  ' : 'FALHA';
  if (!condition) failures += 1;
  console.log(`[${status}] ${name}${detail ? ` — ${detail}` : ''}`);
}

async function fetchPath(path, init) {
  return fetch(`${url}${path}`, { redirect: 'manual', ...init });
}

async function main() {
  const home = await fetchPath('/');
  const html = await home.text();
  const csp = home.headers.get('content-security-policy') ?? '';

  check('GET / responde 200', home.status === 200, String(home.status));
  check('Content-Type HTML', (home.headers.get('content-type') ?? '').includes('text/html'));
  check('CSP presente', csp.length > 0);
  check('CSP usa nonce', /script-src 'self' 'nonce-[^']+'/.test(csp));
  check('CSP sem unsafe-eval em produção', !csp.includes("'unsafe-eval'"));
  check('CSP frame-src Google Maps', csp.includes('frame-src https://www.google.com'));
  check('CSP upgrade-insecure-requests', csp.includes('upgrade-insecure-requests'));
  check(
    'HSTS presente',
    /max-age=63072000/.test(home.headers.get('strict-transport-security') ?? ''),
  );
  check('X-Content-Type-Options nosniff', home.headers.get('x-content-type-options') === 'nosniff');
  check('X-Frame-Options SAMEORIGIN', home.headers.get('x-frame-options') === 'SAMEORIGIN');
  check(
    'Referrer-Policy',
    home.headers.get('referrer-policy') === 'strict-origin-when-cross-origin',
  );
  check('Permissions-Policy', (home.headers.get('permissions-policy') ?? '').length > 0);
  check('COOP same-origin', home.headers.get('cross-origin-opener-policy') === 'same-origin');
  check('X-Powered-By removido', !home.headers.has('x-powered-by'));
  check('Sem X-Robots-Tag noindex', !home.headers.has('x-robots-tag'));
  check('Sem marca antiga no HTML', !/atelier|precioza|openpage/i.test(html));
  check('Polo Open Knit presente', html.includes('Polo Open Knit'));
  check('Descrição comprovada presente', html.includes('Malha vazada'));
  check('JSON-LD ClothingStore presente', html.includes('"@type":"ClothingStore"'));
  check(
    'Instagram @eliana_malhas no HTML',
    html.includes('instagram.com/eliana_malhas') && html.includes('@eliana_malhas'),
  );
  check('Logo bege 1056 presente no HTML', html.includes('/brand/logo-bege-1056.png'));
  check('Sem logo SVG antiga', !html.includes('logo-bege.svg'));
  const legacyBrand = ['eliane', 'malhass'].join('_');
  const legacyMarket = ['mercado', 'livre'].join('');
  check(
    'Sem referências antigas de marca/marketplace',
    !new RegExp(`${legacyBrand}|${legacyMarket}|meli\\.la`, 'i').test(html),
  );
  check(
    'Sem URLs externas de marketplace no HTML',
    !new RegExp(`${legacyMarket}\\.com\\.br|tiktok\\.com/|shopee\\.com\\.br/|shp\\.ee/`).test(html),
  );

  for (const path of [
    '/privacidade',
    '/robots.txt',
    '/sitemap.xml',
    '/site.webmanifest',
    '/og-image.png',
    '/brand/logo-bege-1056.png',
    '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-02-retrato.webp',
    '/products/polo-open-knit-bege-areia/polo-open-knit-bege-areia-03-detalhes.webp',
    '/icon-512.png',
    '/favicon.ico',
  ]) {
    const res = await fetchPath(path);
    check(`GET ${path}`, res.status === 200, String(res.status));
    if (path === '/robots.txt') {
      const text = await res.text();
      check('robots.txt bloqueia /go/', /Disallow: \/go\//i.test(text));
    }
    if (path === '/privacidade') {
      const text = await res.text();
      check(
        'Privacidade cita TikTok Shop e Shopee',
        /TikTok\s*Shop/.test(text) && /Shopee/.test(text),
      );
      check('Privacidade sem marketplace antigo', !/mercado\s*livre/i.test(text));
    }
  }

  const og = await fetchPath('/og-image.png');
  const ogType = og.headers.get('content-type') ?? '';
  check('OG image é PNG', ogType.includes('image/png'), ogType);

  const goInvalid = await fetchPath('/go/slug-invalido/tiktokshop');
  check('/go sem link responde 404 genérico', goInvalid.status === 404, String(goInvalid.status));
  check('404 de /go sem vazar detalhes', !(await goInvalid.text()).match(/DATABASE_URL|postgres/i));
  check('/go não é indexável', (goInvalid.headers.get('cache-control') ?? '').includes('no-store'));

  const goBadSlug = await fetchPath('/go/INVALID!/shopee');
  check('/go rejeita slug inválido', goBadSlug.status === 404, String(goBadSlug.status));

  const goBadMarket = await fetchPath('/go/polo-open-knit-bege-areia/amazon');
  check(
    '/go rejeita marketplace fora do enum',
    goBadMarket.status === 404,
    String(goBadMarket.status),
  );

  const unknown = await fetchPath('/rota-inexistente');
  check('Rota desconhecida responde 404', unknown.status === 404, String(unknown.status));

  console.log(
    failures === 0
      ? '\nTodas as verificações passaram.'
      : `\n${failures} verificação(ões) falharam.`,
  );
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
