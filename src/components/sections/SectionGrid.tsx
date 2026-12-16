/** Grade das seções: entradas (4/12, sticky) + resultados (8/12) a partir de 1024px. */
export function SectionGrid({ inputs, results }: { inputs: React.ReactNode; results: React.ReactNode }) {
  return (
    <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
      <div className="space-y-4 lg:sticky lg:top-[calc(var(--nav-height)+24px)] lg:col-span-4 lg:self-start lg:space-y-6">
        {inputs}
      </div>
      <div className="min-w-0 space-y-4 lg:col-span-8 lg:space-y-6">{results}</div>
    </div>
  );
}
