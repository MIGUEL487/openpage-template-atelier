const careSteps = [
  {
    step: '01',
    title: 'Lave à mão',
    description: 'Use água fria e sabão neutro. Evite torcer ou esfregar a peça com força.',
  },
  {
    step: '02',
    title: 'Seque na horizontal',
    description:
      'Retire o excesso de água com uma toalha limpa e deixe secar na horizontal, à sombra.',
  },
  {
    step: '03',
    title: 'Evite calor',
    description: 'Não use secadora nem ferro quente. Se precisar, passe com temperatura baixa.',
  },
  {
    step: '04',
    title: 'Guarde dobrado',
    description:
      'Dobre a peça e guarde em local seco e arejado. Evite pendurar por longos períodos.',
  },
];

export default function CareGuide() {
  return (
    <section id="cuidados" className="scroll-mt-24 border-t border-et-line bg-et-bg py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div
          className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
          data-reveal-group
        >
          <div className="max-w-2xl" data-reveal-lines>
            <span className="kicker" data-reveal-item>
              Cuidados
            </span>
            <h2 className="mt-4 font-serif text-4xl font-light leading-tight tracking-tight text-et-ink sm:text-5xl">
              <span className="reveal-line">
                <span data-reveal-line className="block">
                  Para a malha
                </span>
              </span>
              <span className="reveal-line">
                <span data-reveal-line className="block italic text-et-muted">
                  durar mais.
                </span>
              </span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-et-muted" data-reveal-item>
            Alguns gestos simples na lavagem e na guarda ajudam a preservar o caimento e a textura
            da malha.
          </p>
        </div>

        <ol
          className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4"
          data-reveal-group
        >
          {careSteps.map((item) => (
            <li key={item.step} data-reveal-item className="border-t border-et-line pt-5">
              <span
                data-reveal-deco
                aria-hidden="true"
                className="mb-3 block h-px w-10 origin-left bg-et-sand-deep/70"
              />
              <span className="font-serif text-3xl font-light text-et-sand-deep" aria-hidden="true">
                {item.step}
              </span>
              <h3 className="mt-2 font-serif text-2xl font-normal text-et-ink">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-et-muted">{item.description}</p>
            </li>
          ))}
        </ol>

        <p className="mt-10 text-sm text-et-muted">
          Em caso de dúvida sobre uma peça específica,{' '}
          <a href="#contato" className="link-underline text-et-ink">
            fale com a gente
          </a>
          .
        </p>
      </div>
    </section>
  );
}
