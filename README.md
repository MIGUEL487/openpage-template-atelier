# Eliana Tricot

Site oficial da **Eliana Tricot**, malharia em Monte Sião (MG). Catálogo de peças em malha, contato direto pelo WhatsApp e redirecionamento seguro para anúncios no Mercado Livre e na Shopee.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript (strict)
- Tailwind CSS com tokens `et-*` em `src/app/globals.css` e `tailwind.config.ts`
- GSAP + Lenis (rolagem suave com um único loop RAF) e Three.js apenas no Hero (chunk lazy, desativado em mobile/reduced-motion)
- Neon Postgres via `@neondatabase/serverless` (HTTP)
- Cloudflare Workers via `@opennextjs/cloudflare`
- Fontes Cormorant Garamond e Inter via `next/font/google`

## Estrutura

```
db/
  migrations/0001_init.sql   # schema products, product_links, link_clicks + role eliana_app
  seed.sql                   # catálogo inicial (Polo Open Knit — Bege Areia)
public/                      # ícones, logo, og-image, manifest, _headers
src/
  app/                       # layout, home, /privacidade, /robots.txt, /sitemap.xml, /go/[slug]/[marketplace]
  components/                # seções, cards, modal, efeito Three.js do Hero
  config/site.ts             # fonte única de dados do negócio e derivados
  data/fallback-products.ts  # contingência local quando DATABASE_URL não está definida
  lib/                       # db, produtos, validação de marketplace, formatação
  middleware.ts              # CSP com nonce por requisição
scripts/verify-deploy.mjs    # checagem pós-deploy (headers, páginas, /go)
```

## Desenvolvimento

Requisitos: Node.js 22+.

```bash
npm install
cp .env.example .env.local   # preencha NEXT_PUBLIC_SITE_URL e DATABASE_URL
npm run dev
```

Sem `DATABASE_URL`, o catálogo usa o fallback local de `src/data/fallback-products.ts` e `/go/*` responde 404 genérico.

### Scripts

| Script | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run lint` | ESLint (`next/core-web-vitals`), zero warnings |
| `npm run typecheck` | `tsc --noEmit` com `strict` e `noUncheckedIndexedAccess` |
| `npm run build` | Build de produção do Next.js |
| `npm run format` / `format:check` | Prettier |
| `npm run build:cf` | Build OpenNext para Cloudflare Workers |
| `npm run preview` | Preview local do Worker |
| `npm run upload` / `deploy` | Upload de versão / deploy em produção |
| `npm run verify:deploy -- <URL>` | Verifica headers, páginas e `/go` em um deploy |

## Banco de dados (Neon)

1. Crie uma branch de migração no projeto Neon.
2. Aplique `db/migrations/0001_init.sql` e depois `db/seed.sql` na branch de migração; valide.
3. Aplique os mesmos arquivos na branch principal.
4. Defina uma senha forte para o role `eliana_app` (somente leitura em `products`/`product_links`, insert em `link_clicks`) fora do repositório.
5. Use a connection string **pooled** com `sslmode=require` do role `eliana_app` como secret `DATABASE_URL` no Cloudflare. Nunca commite essa string.

## Cloudflare (OpenNext)

```bash
npx wrangler secret put DATABASE_URL
npm run build:cf
npm run upload   # versão de preview
npm run deploy   # promoção para produção
```

Configure `NEXT_PUBLIC_SITE_URL` com o domínio final antes do deploy de produção. O Worker `eliana-tricot` usa `nodejs_compat` e assets estáticos do OpenNext.

### Cabeçalhos e segurança

- CSP com nonce por requisição em `src/middleware.ts`; demais headers em `next.config.ts` e `public/_headers` (assets).
- HSTS, `nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy` e `COOP: same-origin`.
- `/go/[slug]/[marketplace]` valida slug, enum de marketplace e allowlist de hosts (`mercadolivre.com.br`, `meli.la`, `shopee.com.br`, `shp.ee`), apenas `https`, sem credenciais/portas incomuns/homógrafos. Registra apenas produto + marketplace em `link_clicks` (sem IP, user-agent ou cookies).
- Rate limit para `/go/*` deve ser configurado no Cloudflare quando houver zona/domínio próprio.

## Conteúdo

- Dados do negócio: `src/config/site.ts` é a única fonte de verdade (endereço, telefone, WhatsApp, mapa).
- Fotos reais de produtos: colocar arquivos em `public/images/...` (mesma origem, exigido pela CSP) e preencher `image_url` no banco com o caminho iniciado por `/`.
- Preço, composição, tamanhos, cores adicionais e links de marketplace são cadastrados no banco (`products` e `product_links`).
