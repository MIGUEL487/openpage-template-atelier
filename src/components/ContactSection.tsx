import { ArrowUpRight, Instagram, MapPin, MessageCircle, Phone } from 'lucide-react';
import { siteConfig } from '@/config/site';

export default function ContactSection() {
  const { address } = siteConfig;

  return (
    <section
      id="contato"
      className="scroll-mt-24 border-t border-et-line bg-et-surface py-20 md:py-28"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-5 md:px-8 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div data-reveal-lines>
            <span className="kicker">Contato e localização</span>
            <h2 className="mt-4 font-serif text-4xl font-light leading-tight tracking-tight text-et-ink sm:text-5xl">
              <span className="reveal-line">
                <span data-reveal-line className="block">
                  Fale com a gente
                </span>
              </span>
              <span className="reveal-line">
                <span data-reveal-line className="block italic text-et-muted">
                  ou venha nos visitar.
                </span>
              </span>
            </h2>
          </div>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-et-muted" data-reveal-group>
            <span data-reveal-item className="block">
              O atendimento acontece pelo WhatsApp e por telefone. Antes de visitar, fale com a
              nossa equipe para confirmar a disponibilidade das peças.
            </span>
          </p>

          <div className="mt-8 flex flex-wrap gap-3" data-reveal-group>
            <a
              href={siteConfig.whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              data-magnetic
              className="btn-primary"
              data-reveal-item
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp {siteConfig.phone.display}
            </a>
            <a href={siteConfig.telUrl} data-magnetic className="btn-outline" data-reveal-item>
              <Phone className="h-4 w-4" aria-hidden="true" />
              Ligar
            </a>
          </div>

          <address className="mt-10 space-y-4 not-italic" data-reveal-group data-reveal-item>
            <div className="flex items-start gap-3" data-reveal-item>
              <MapPin
                className="mt-0.5 h-5 w-5 flex-shrink-0 text-et-sand-deep"
                aria-hidden="true"
              />
              <div className="text-sm leading-relaxed text-et-ink">
                <p>{address.street}</p>
                <p>{address.district}</p>
                <p>
                  {address.city} - {address.state}
                </p>
                <p>CEP {address.zip}</p>
              </div>
            </div>

            <div data-reveal-item>
              <a
                href={siteConfig.mapsLinkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline inline-flex items-center gap-1 text-sm font-medium text-et-ink"
              >
                Abrir no Google Maps / Como chegar
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <div className="pt-1 text-sm" data-reveal-item>
              <a
                href={siteConfig.telUrl}
                className="link-underline inline-flex items-center gap-2 text-et-ink"
              >
                <Phone className="h-4 w-4 text-et-sand-deep" aria-hidden="true" />
                {siteConfig.phone.display}
              </a>
            </div>

            <div className="text-sm" data-reveal-item>
              <a
                href={siteConfig.social.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline inline-flex items-center gap-2 text-et-ink"
              >
                <Instagram className="h-4 w-4 text-et-sand-deep" aria-hidden="true" />
                {siteConfig.social.instagram.handle}
              </a>
            </div>
          </address>
        </div>

        <div className="lg:col-span-7" data-reveal-image>
          <div className="h-[340px] overflow-hidden rounded-2xl border border-et-line bg-et-bg sm:h-[420px] lg:h-full lg:min-h-[460px]">
            <iframe
              src={siteConfig.mapsEmbedUrl}
              title="Localização da Eliana Tricot"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full border-0"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
