import Link from 'next/link';

export default function NotFound() {
  return (
    <main
      id="conteudo"
      className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-5 py-20 text-center"
    >
      <span className="kicker">Página não encontrada</span>
      <h1 className="mt-5 font-serif text-4xl font-light tracking-tight text-et-ink sm:text-5xl">
        Este caminho não existe.
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-et-muted">
        O endereço pode ter mudado ou sido digitado incorretamente. Volte ao início para conhecer a
        coleção da Eliana Tricot.
      </p>
      <Link href="/" className="btn-primary mt-8">
        Voltar para o início
      </Link>
    </main>
  );
}
