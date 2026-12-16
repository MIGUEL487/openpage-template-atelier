import { ArrowUp, MessageCircle } from 'lucide-react';
import { siteConfig } from '@/config/site';
import BrandLogo from './BrandLogo';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { address } = siteConfig;

  return (
    <footer className="border-t border-et-line bg-et-bg">
      <div className="mx-auto max-w-6xl px-5 py-14 md:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <a
              href="#inicio"
              className="inline-flex items-center gap-3"
              aria-label={`${siteConfig.name} — ir para o início`}
            >
              <BrandLogo className="h-11 w-11" />
              <span className="font-serif text-2xl tracking-[0.14em] text-et-ink">
                {siteConfig.name}
              </span>
            </a>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-et-muted">
              {siteConfig.description}
            </p>
            <p className="mt-5 text-sm leading-relaxed text-et-muted">
              {address.street}, {address.district}
              <br />
              {address.city} - {address.state}, {address.zip}
            </p>
          </div>

          <nav className="md:col-span-3" aria-label="Navegação do rodapé">
            <p className="text-[11px] font-medium uppercase tracking-ultra text-et-muted">
              Navegação
            </p>
            <ul className="mt-4 space-y-3 text-sm">
              {siteConfig.nav.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="text-et-ink underline-offset-4 transition-colors hover:text-et-sand-deep hover:underline"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="/privacidade"
                  className="text-et-ink underline-offset-4 transition-colors hover:text-et-sand-deep hover:underline"
                >
                  Política de Privacidade
                </a>
              </li>
            </ul>
          </nav>

          <div className="md:col-span-4">
            <p className="text-[11px] font-medium uppercase tracking-ultra text-et-muted">
              Contato
            </p>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href={siteConfig.whatsappUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-et-ink underline-offset-4 transition-colors hover:text-et-sand-deep hover:underline"
                >
                  WhatsApp · {siteConfig.phone.display}
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.telUrl}
                  className="text-et-ink underline-offset-4 transition-colors hover:text-et-sand-deep hover:underline"
                >
                  Telefone · {siteConfig.phone.display}
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.mapsLinkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-et-ink underline-offset-4 transition-colors hover:text-et-sand-deep hover:underline"
                >
                  Como chegar (Google Maps)
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.social.instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-et-ink underline-offset-4 transition-colors hover:text-et-sand-deep hover:underline"
                >
                  Instagram {siteConfig.social.instagram.handle}
                </a>
              </li>
            </ul>
            <a
              href={siteConfig.whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              data-magnetic
              className="btn-primary mt-6 min-h-11 px-5 py-2.5 text-[10px]"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Falar no WhatsApp
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-et-line pt-6 text-xs text-et-muted sm:flex-row sm:items-center">
          <p>
            © {currentYear} {siteConfig.name}. Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-5">
            <span>
              {address.city} - {address.state}
            </span>
            <a
              href="#inicio"
              className="inline-flex items-center gap-1.5 text-et-ink underline-offset-4 hover:underline"
            >
              Voltar ao topo
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
