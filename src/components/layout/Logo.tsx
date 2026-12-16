/** Ícone do app (2×2 com + − × ÷), portado da v1 com o gradiente herói. */
export function Logo() {
  return (
    <span
      aria-hidden="true"
      className="bg-hero grid size-7 shrink-0 grid-cols-2 grid-rows-2 overflow-hidden rounded-[7px] text-[11px] leading-none font-semibold text-hero-text"
    >
      <span className="flex items-center justify-center">+</span>
      <span className="flex items-center justify-center">−</span>
      <span className="flex items-center justify-center">×</span>
      <span className="flex items-center justify-center">÷</span>
    </span>
  );
}
