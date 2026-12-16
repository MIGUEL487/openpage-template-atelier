import type { Metadata } from 'next';
import Link from 'next/link';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: 'Política de Privacidade',
  description:
    'Saiba quais dados são tratados no site da Eliana Tricot: apenas contagem anônima de cliques em links de marketplace, sem cookies de rastreamento.',
  alternates: { canonical: '/privacidade' },
};

export default function PrivacyPage() {
  return (
    <main id="conteudo" className="mx-auto max-w-3xl px-5 py-16 md:px-8 md:py-24">
      <Link href="/" className="link-underline text-sm text-et-ink">
        ← Voltar para o início
      </Link>

      <h1 className="mt-8 font-serif text-4xl font-light leading-tight tracking-tight text-et-ink sm:text-5xl">
        Política de Privacidade
      </h1>
      <p className="mt-4 text-sm text-et-muted">
        Última atualização: dezembro de 2026 · {siteConfig.name}
      </p>

      <div className="mt-10 space-y-8 text-base leading-relaxed text-et-ink">
        <section>
          <h2 className="font-serif text-2xl text-et-ink">O que coletamos</h2>
          <p className="mt-3 text-et-muted">
            Este site não utiliza cookies de rastreamento, pixels de redes sociais nem ferramentas
            de analytics de terceiros. Quando você clica em um dos links de marketplace (TikTok Shop
            ou Shopee) exibidos no catálogo, registramos apenas a contagem anônima do clique —
            produto e marketplace —, sem armazenar endereço IP, dados do navegador ou qualquer
            identificador pessoal.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-et-ink">Base legal</h2>
          <p className="mt-3 text-et-muted">
            A contagem anônima de cliques é usada somente para entender quais produtos despertam
            mais interesse, com base no legítimo interesse (art. 7º, IX, da Lei nº 13.709/2018 —
            LGPD). Como não há dados que permitam identificar você, essa contagem não é vinculada a
            pessoas.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-et-ink">Contato pelo WhatsApp e telefone</h2>
          <p className="mt-3 text-et-muted">
            O contato acontece por iniciativa sua, pelo WhatsApp ou telefone informados nesta
            página. Ao iniciar uma conversa, os dados que você compartilhar (como nome, número de
            telefone e mensagem) são utilizados para responder à sua solicitação e ficam sujeitos
            também às políticas de privacidade do WhatsApp/Meta. Não mantemos esses dados em bancos
            de dados do site.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-et-ink">Links externos</h2>
          <p className="mt-3 text-et-muted">
            Ao escolher &ldquo;Comprar no TikTok Shop&rdquo; ou &ldquo;Comprar na Shopee&rdquo;,
            você é direcionado para o anúncio da peça na plataforma escolhida. O tratamento de dados
            nesses sites segue as políticas próprias de cada plataforma.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-et-ink">Seus direitos</h2>
          <p className="mt-3 text-et-muted">
            Nos termos da LGPD, você pode solicitar informações sobre o tratamento de dados ou a
            exclusão de dados de conversas entrando em contato pelo WhatsApp{' '}
            <a
              href={siteConfig.whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline text-et-ink"
            >
              {siteConfig.phone.display}
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-et-ink">Alterações nesta política</h2>
          <p className="mt-3 text-et-muted">
            Se o site passar a usar novas ferramentas que tratem dados pessoais, esta página será
            atualizada antes da mudança. Se houver necessidade de cookies de medição ou publicidade,
            um aviso de consentimento será exibido previamente.
          </p>
        </section>
      </div>
    </main>
  );
}
