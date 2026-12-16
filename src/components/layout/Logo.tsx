import { useId } from 'react';

/** Ícone do app: curva de crescimento sobre o gradiente herói (mesmo desenho de public/icon.svg). */
export function Logo() {
  const gradientId = useId();
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" className="size-7 shrink-0">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2B1464" />
          <stop offset="1" stopColor="#6B21A8" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill={`url(#${gradientId})`} />
      <g fill="#FFFFFF" fillOpacity="0.16">
        <rect x="13" y="40" width="8" height="12" rx="2" />
        <rect x="25" y="34" width="8" height="18" rx="2" />
        <rect x="37" y="24" width="8" height="28" rx="2" />
      </g>
      <path d="M12 46 C 28 45, 39 38, 48 18" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
      <circle cx="48.5" cy="17" r="5.5" fill="#00E396" />
    </svg>
  );
}
