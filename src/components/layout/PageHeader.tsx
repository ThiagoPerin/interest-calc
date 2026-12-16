/** Título grande da seção + pergunta que ela responde. */
export function PageHeader({ title, question }: { title: string; question: string }) {
  return (
    <div className="pt-6 pb-4 lg:pt-8">
      <h1 className="text-large-title lg:text-large-title-lg">{title}</h1>
      <p className="mt-1 text-text-secondary">{question}</p>
    </div>
  );
}

/** Container do conteúdo principal (máx. 1120px, margens 16/24/32). */
export function PageContainer({ children }: { children: React.ReactNode }) {
  return (
    <main id="conteudo" tabIndex={-1} className="mx-auto max-w-[1120px] px-4 outline-none sm:px-6 lg:px-8">
      {children}
    </main>
  );
}
