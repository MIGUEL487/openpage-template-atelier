import { getSql } from '@/lib/db';
import { isAllowedMarketplaceUrl, isMarketplace, isValidSlug } from '@/lib/marketplace';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function notFoundResponse(): Response {
  return new Response('Não encontrado', {
    status: 404,
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string; marketplace: string }> },
): Promise<Response> {
  const { slug, marketplace } = await context.params;

  // Validação de entrada antes de qualquer acesso ao banco.
  if (!isValidSlug(slug) || !isMarketplace(marketplace)) {
    return notFoundResponse();
  }

  const sql = getSql();
  if (!sql) {
    console.error('[go] DATABASE_URL ausente');
    return notFoundResponse();
  }

  try {
    const rows = (await sql.query(
      `select p.id, l.url
         from product_links l
         join products p on p.id = l.product_id
        where p.slug = $1
          and l.marketplace = $2
          and l.active = true
          and p.active = true
        limit 1`,
      [slug, marketplace],
    )) as Array<{ id: string; url: string }>;

    const link = rows[0];
    if (!link) return notFoundResponse();

    // Defesa em profundidade: valida a URL armazenada antes do redirect.
    if (!isAllowedMarketplaceUrl(link.url, marketplace)) {
      console.error('[go] URL rejeitada pela allowlist de marketplaces');
      return notFoundResponse();
    }

    // Contagem anônima de cliques: sem IP, user-agent, cookies ou query string.
    try {
      await sql.query('insert into link_clicks (product_id, marketplace) values ($1, $2)', [
        link.id,
        marketplace,
      ]);
    } catch {
      console.error('[go] falha ao registrar clique');
    }

    return new Response(null, {
      status: 302,
      headers: {
        Location: link.url,
        'cache-control': 'no-store',
      },
    });
  } catch (error) {
    // Log interno genérico, sem URL nem parâmetros.
    console.error(
      '[go] erro ao resolver link:',
      error instanceof Error ? error.name : 'desconhecido',
    );
    return notFoundResponse();
  }
}
