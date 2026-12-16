export default function Manifesto() {
  return (
    <section
      id="manifesto"
      className="scroll-mt-24 border-b border-et-line bg-et-bg py-20 md:py-28"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 md:grid-cols-12 md:gap-12 md:px-8">
        <div className="md:col-span-5" data-reveal-lines>
          <span className="kicker">Manifesto</span>
          <h2 className="mt-4 font-serif text-4xl font-light leading-[1.08] tracking-tight text-et-ink sm:text-5xl">
            <span className="reveal-line">
              <span data-reveal-line className="block">
                Vestir com calma,
              </span>
            </span>
            <span className="reveal-line">
              <span data-reveal-line className="block italic text-et-muted">
                usar muitas vezes.
              </span>
            </span>
          </h2>
        </div>

        {/* TODO(eliana): revisar texto do Manifesto antes de publicar. */}
        <div
          className="space-y-5 text-base leading-relaxed text-et-muted md:col-span-7 md:pt-10"
          data-reveal-group
        >
          <p data-reveal-item>
            Na Eliana Tricot acreditamos que uma boa roupa é aquela que você usa muitas vezes. Por
            isso escolhemos malhas de toque agradável, tons neutros e acabamentos discretos — peças
            que funcionam no dia a dia e continuam fazendo sentido com o tempo.
          </p>
          <p data-reveal-item>
            Sem excessos e sem pressa. Só o essencial, bem-feito, para acompanhar quem veste.
          </p>
          <span
            data-reveal-deco
            aria-hidden="true"
            className="block h-px w-24 origin-left bg-et-sand-deep/70"
          />
        </div>
      </div>
    </section>
  );
}
