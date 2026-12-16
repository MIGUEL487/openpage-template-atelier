#!/usr/bin/env node
/**
 * Verificação pós-deploy (preview ou produção).
 * Uso: node scripts/verify-deploy.mjs <URL>
 * Confere status, headers de segurança, CSP com nonce, robots, sitemap,
 * manifest, OG image, /privacidade e o comportamento de /go (404 genérico).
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
  check('JSON-LD ClothingStore presente', html.includes('"@type":"ClothingStore"'));
  check(
    'Sem links externos de marketplace no HTML',
    !/mercadolivre\.com\.br|shopee\.com\.br/.test(html),
  );

  for (const path of [
    '/privacidade',
    '/robots.txt',
    '/sitemap.xml',
    '/site.webmanifest',
    '/og-image.png',
    '/logo-bege.svg',
    '/icon-512.png',
    '/favicon.ico',
  ]) {
    const res = await fetchPath(path);
    check(`GET ${path}`, res.status === 200, String(res.status));
    if (path === '/robots.txt') {
      const text = await res.text();
      check('robots.txt bloqueia /go/', /Disallow: \/go\//i.test(text));
    }
  }

  const goInvalid = await fetchPath('/go/slug-invalido/mercadolivre');
  check('/go sem link responde 404 genérico', goInvalid.status === 404, String(goInvalid.status));
  check('404 de /go sem vazar detalhes', !(await goInvalid.text()).match(/DATABASE_URL|postgres/i));
  check('/go não é indexável', (goInvalid.headers.get('cache-control') ?? '').includes('no-store'));

  const goBadSlug = await fetchPath('/go/INVALID!/mercadolivre');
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
