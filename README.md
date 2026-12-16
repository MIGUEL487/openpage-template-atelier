# Eliana Tricot

Site oficial da **Eliana Tricot**, malharia em Monte Sião (MG). Catálogo de peças em malha, contato direto pelo WhatsApp e redirecionamento seguro para anúncios no **TikTok Shop** e na **Shopee**.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript (strict)
- Tailwind CSS com tokens `et-*` em `src/app/globals.css` e `tailwind.config.ts`
- GSAP + ScrollTrigger + Lenis (um único loop RAF compartilhado) para revelações, pin/scrub, cursor customizado e rolagem suave
- Hero em Canvas 2D + SVG (sem Three.js): trama viva que deforma perto do cursor, fio bege desenhando a silhueta do polo, peça com tilt/giro pinado, título em máscara, marquee e preloader curto
- Neon Postgres via `@neondatabase/serverless` (HTTP) no site; `psycopg` no painel local
- Cloudflare Workers via `@opennextjs/cloudflare`
- Fontes Cormorant Garamond e Inter via `next/font/google`

## Estrutura

```
db/
  migrations/0001_init.sql                    # schema base (products, product_links, link_clicks, role eliana_app)
  migrations/002_marketplaces_tiktok_shopee.sql # TikTok Shop/Shopee, product_images, remove image_url
  seed.sql                                    # catálogo inicial (Polo Open Knit — Bege Areia + 6 fotos)
public/
  brand/logo-bege-1056.png                    # única logo (bege #DEC8A5, 1056×1056, fundo transparente)
  products/polo-open-knit-bege-areia/         # 6 fotos WebP da Polo Open Knit
  og-image.png                                # 1200×630, fundo #FBF8F3, logo bege + nome
  favicon.ico, favicon-*.png, icon-*.png, apple-touch-icon.png, site.webmanifest, _headers
src/
  app/                       # layout, home, /privacidade, /robots.txt, /sitemap.xml, /go/[slug]/[marketplace]
  components/                # seções, cards, modal com carrossel/zoom, hero, preloader, efeitos globais
  config/site.ts             # fonte única de dados do negócio e derivados
  data/fallback-products.ts  # contingência local quando DATABASE_URL não está definida
  lib/                       # db, produtos, validação de marketplace, formatação
  middleware.ts              # CSP com nonce por requisição
tools/produtos/              # painel local em Python para cadastrar peças, fotos e links
scripts/verify-deploy.mjs    # checagem pós-deploy (headers, páginas, catálogo, /go)
```

## Desenvolvimento

Requisitos: Node.js 22+.

```bash
npm install
cp .env.example .env.local   # preencha NEXT_PUBLIC_SITE_URL e DATABASE_URL
npm run dev
```

Sem `DATABASE_URL`, o catálogo usa o fallback local de `src/data/fallback-products.ts` e `/go/*` responde 404 genérico.

> O site lê o catálogo do Neon com cache curto em memória (60 s). Um produto gravado pelo painel aparece no site em até cerca de um minuto, sem alterar código nem fazer deploy.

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
| `npm run upload` / `deploy` | Upload de versão / deploy do Worker |
| `npm run verify:deploy -- <URL>` | Verifica headers, páginas, logo, catálogo e `/go` em um deploy |

## Banco de dados (Neon)

1. Crie uma branch de migração no projeto Neon.
2. Aplique `db/migrations/0001_init.sql`, depois `db/migrations/002_marketplaces_tiktok_shopee.sql` e por fim `db/seed.sql`; valide.
3. Aplique os mesmos arquivos na branch principal.
4. Roles separados:
   - `eliana_app`: role do site, privilégio mínimo — `SELECT` em `products`, `product_links` e `product_images`; `INSERT` em `link_clicks` (sem `UPDATE`/`DELETE`). Use a connection string **pooled** com `sslmode=require` como secret `DATABASE_URL` no Cloudflare. Nunca commite essa string.
   - `eliana_admin`: role do painel local (`tools/produtos`), com leitura/escrita no catálogo e sem acesso a `link_clicks`. A senha fica apenas em `.env.local` (ignorado pelo Git), nunca no repositório nem no Worker.

### Migração 002 (marketplaces e imagens)

`002_marketplaces_tiktok_shopee.sql` remove links do marketplace descontinuado, restringe `product_links.marketplace` a `tiktokshop`/`shopee`, preserva o histórico de cliques antigo com um marcador próprio sem reutilizar o valor removido, cria `product_images` (URLs locais `/products/<slug>/<arquivo>.webp`), remove `products.image_url` e concede `SELECT` em `product_images` ao `eliana_app`.

## Cloudflare (OpenNext)

```bash
npx wrangler secret put DATABASE_URL   # role eliana_app (pooled, sslmode=require)
npm run build:cf
npm run upload   # versão de preview
npm run deploy   # promoção para produção
```

Configure `NEXT_PUBLIC_SITE_URL` com o domínio final antes do deploy de produção. O Worker `eliana-tricot` usa `nodejs_compat` e assets estáticos do OpenNext. Para validar mudanças antes da produção, publique primeiro no Worker de preview `eliana-tricot-preview` e rode `npm run verify:deploy -- <URL-do-preview>`.

### Cabeçalhos e segurança

- CSP com nonce por requisição em `src/middleware.ts`; demais headers em `next.config.ts` e `public/_headers` (assets).
- HSTS, `nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy` e `COOP: same-origin`.
- `/go/[slug]/[marketplace]` valida slug, enum de marketplace (`tiktokshop`/`shopee`) e allowlist exata de hostnames parseados:
  - **TikTok Shop:** `tiktok.com`, `www.tiktok.com`, `shop.tiktok.com`, `vm.tiktok.com`, `vt.tiktok.com`.
  - **Shopee:** `shopee.com.br`, `s.shopee.com.br`, `shp.ee`.
  - Somente `https`, sem credenciais, porta explícita ou homógrafos. Registra apenas produto + marketplace em `link_clicks` (sem IP, user-agent ou cookies). Domínio fora da allowlist responde 404 genérico.
- Imagens de produto são servidas pela própria origem (`/products/...`), compatíveis com `img-src 'self' data: blob:`.
- Rate limit para `/go/*` deve ser configurado no Cloudflare quando houver zona/domínio próprio.

## Painel local de produtos (`tools/produtos`)

O painel em Python (`python tools/produtos/app.py`) cadastra produtos, cores, tamanhos, fotos (arrastar e soltar, reordenação, capa, `alt`, conversão WebP 1080/480 sem EXIF/GPS) e links do TikTok Shop e Shopee com validação imediata, salva no Neon em transação, mostra pré-visualização de card/modal e publica as fotos via comandos fixos (`git add public/products` → commit → push → `npm run deploy`).

- Sobe apenas em `127.0.0.1:8787`, exige token aleatório por execução (impresso no terminal no endereço completo), valida `Host`/`Origin`, lê `DATABASE_URL` de `.env.local` e nunca loga nem envia a string ao navegador.
- Passo a passo para a cliente e detalhes de segurança: [`tools/produtos/README.md`](tools/produtos/README.md).
- Atalhos opcionais: `tools/produtos/iniciar.bat` (Windows) e `tools/produtos/iniciar.command` (macOS/Linux).
- Dependências Python: `python3 -m pip install -r tools/produtos/requirements.txt` (`Pillow`, `psycopg[binary]`).

### Alternativa futura: Cloudflare R2

As fotos ficam em `public/products/<slug>/` e viajam com o deploy, o que mantém a CSP simples e o catálogo versionado. Se o volume crescer, é possível mover os arquivos para um bucket **Cloudflare R2** (servido por rota `/media/*` no Worker ou domínio próprio) e ajustar `img-src` na CSP. Como o banco já grava caminhos relativos validados por regex, a mudança ficaria restrita ao upload do painel e à validação de URL.

## Conteúdo e identidade

- Dados do negócio: `src/config/site.ts` é a única fonte de verdade (endereço, telefone, WhatsApp, mapa, Instagram `@eliana_malhas`).
- Logo: apenas `public/brand/logo-bege-1056.png` (bege `#DEC8A5`, PNG transparente), usada de forma decorativa (`alt=""`, `aria-hidden`) ao lado do nome em serifa; sem filtros CSS, sem variantes escuras/coloridas. Favicons e `og-image.png` foram gerados a partir dela.
- Fotos: `public/products/<slug>/` em WebP, cadastradas em `product_images` com ordem, `alt` e (opcional) miniatura. A capa é a primeira foto (4:5).
- A Polo Open Knit — Bege Areia tem 6 fotos e descrição baseada apenas no material da marca: malha vazada (open knit), gola polo, decote V, manga curta, punhos e barra canelados, proposta elegante-casual. Preço, composição e tamanhos ficam como “Consulte” até a cliente informar.
- Links de compra são cadastrados em `product_links` e exibidos como “Comprar no TikTok Shop”, “Comprar na Shopee” e, como secundário, “Tirar dúvidas” no WhatsApp. Sem link válido, o botão correspondente não aparece; sem nenhum marketplace, fica apenas o WhatsApp.
