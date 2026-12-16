import { siteConfig } from '@/config/site';

export default function About() {
  return (
    <section
      id="sobre"
      className="scroll-mt-24 border-t border-et-line bg-et-surface py-20 md:py-28"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 md:grid-cols-12 md:gap-12 md:px-8">
        <div className="md:col-span-5" data-reveal-lines>
          <span className="kicker">Sobre</span>
          <h2 className="mt-4 font-serif text-4xl font-light leading-tight tracking-tight text-et-ink sm:text-5xl">
            <span className="reveal-line">
              <span data-reveal-line className="block">
                Eliana Tricot,
              </span>
            </span>
            <span className="reveal-line">
              <span data-reveal-line className="block italic text-et-muted">
                de Monte Sião - MG.
              </span>
            </span>
          </h2>
        </div>

        {/* TODO(eliana): revisar e completar o texto institucional (história, equipe, diferenciais reais). */}
        <div
          className="space-y-5 text-base leading-relaxed text-et-muted md:col-span-7 md:pt-2"
          data-reveal-group
        >
          <p data-reveal-item>
            A Eliana Tricot é uma malharia de {siteConfig.address.city}, Minas Gerais. Nossa
            proposta é simples: oferecer peças em malha em tons neutros, com caimento confortável e
            acabamento cuidadoso, para acompanhar diferentes momentos do dia.
          </p>
          <p data-reveal-item>
            O atendimento é próximo e direto pelo WhatsApp: ajudamos você a conferir tamanhos, cores
            e disponibilidade antes de escolher. Também divulgamos nosso endereço para quem deseja
            visitar a cidade.
          </p>
          <p data-reveal-item>
            <a
              href={siteConfig.whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              data-magnetic
              className="link-underline inline-flex font-medium text-et-ink"
            >
              Falar com a Eliana Tricot no WhatsApp
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
