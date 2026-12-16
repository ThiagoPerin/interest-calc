'use client';

import { CircleAlert } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { useI18n } from '@/i18n/I18nProvider';
import { cn } from '@/lib/cn';
import { formatCurrency, formatNumber, formatPercent } from '@/lib/format';
import type { Locale } from '@/lib/locale';
import { parseNumber } from '@/lib/parse';
import { validateField, type FieldError, type FieldSpec, type FieldValue } from '@/lib/validation';

export type NumberKind = 'money' | 'percent' | 'integer';

interface NumberFieldProps {
  id: string;
  label: string;
  value: FieldValue;
  onChange: (value: FieldValue) => void;
  spec: FieldSpec;
  kind: NumberKind;
  /** Prefixo visual (R$, $), aria-hidden. */
  prefix?: string;
  /** Sufixo visual (%, anos, /mês), aria-hidden. */
  suffix?: string;
  /** Unidade lida por leitor de tela junto ao rótulo (ex.: "em reais", "por cento"). */
  srUnit?: string;
  help?: React.ReactNode;
  /** Controle à direita do rótulo (segmented de unidade). */
  accessory?: React.ReactNode;
  className?: string;
  /** Força a exibição do erro (ex.: depois de "Ir para o campo"). */
  forceError?: boolean;
  /** "inline": rótulo à esquerda e campo compacto (faixa global). */
  layout?: 'stacked' | 'inline';
}

const DECIMALS: Record<NumberKind, { min: number; max: number }> = {
  money: { min: 2, max: 2 },
  percent: { min: 0, max: 4 },
  integer: { min: 0, max: 0 },
};

function display(value: number, kind: NumberKind, locale: Locale) {
  const d = DECIMALS[kind];
  return formatNumber(value, locale, { minFractionDigits: d.min, maxFractionDigits: d.max });
}

/** Texto do erro no idioma ativo. */
export function useFieldErrorText() {
  const { locale, m, t } = useI18n();
  return (error: FieldError, kind: NumberKind): string => {
    if (error.code === 'required') return m.error.required;
    if (error.code === 'invalidNumber') {
      const example = kind === 'money' ? display(10000.5, 'money', locale) : kind === 'percent' ? display(4.5, 'percent', locale) : '10';
      return t(m.error.invalidNumber, { example });
    }
    const fmt = (v: number) =>
      kind === 'money' ? formatCurrency(v, locale) : kind === 'percent' ? formatPercent(v, locale) : formatNumber(v, locale);
    return t(m.error.range, { min: fmt(error.min), max: fmt(error.max) });
  };
}

/**
 * Campo numérico (02-design.md, 4.1): type="text" + inputmode="decimal" para aceitar vírgula e ponto.
 * Sem foco mostra o valor formatado; em foco mantém o texto digitado. O erro aparece ao sair do
 * campo ou após 600ms sem digitar.
 */
export function NumberField({
  id,
  label,
  value,
  onChange,
  spec,
  kind,
  prefix,
  suffix,
  srUnit,
  help,
  accessory,
  className,
  forceError,
  layout = 'stacked',
}: NumberFieldProps) {
  const inline = layout === 'inline';
  const { locale } = useI18n();
  const errorText = useFieldErrorText();
  const messageId = useId();
  const [draft, setDraft] = useState('');
  const [focused, setFocused] = useState(false);
  const [touched, setTouched] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const invalidText = value !== null && Number.isNaN(value);
  const shown = focused || invalidText ? draft : value === null ? '' : display(value, kind, locale);
  const error = validateField(value, spec);
  const showError = Boolean(error) && (touched || Boolean(forceError));

  return (
    <div className={cn(inline && 'flex flex-wrap items-center gap-x-2', className)}>
      <div className={cn('flex min-h-8 items-center justify-between gap-3', !inline && 'mb-1.5')}>
        <label htmlFor={id} className="text-subheadline font-semibold text-text-primary">
          {label}
          {srUnit && <span className="sr-only"> ({srUnit})</span>}
        </label>
        {accessory}
      </div>
      <div
        className={cn(
          'field-box flex h-11 items-center gap-2 rounded-md border bg-fill px-3 transition-[border-color] duration-[var(--duration-fast)]',
          inline && 'w-28',
          'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus-ring',
          showError
            ? 'border-2 border-danger px-[11px]'
            : 'border-border-field focus-within:border-2 focus-within:border-accent focus-within:px-[11px] [@media(hover:hover)]:hover:border-text-secondary',
        )}
      >
        {prefix && (
          <span aria-hidden="true" className="text-text-secondary">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="text"
          inputMode={kind === 'integer' ? 'numeric' : 'decimal'}
          autoComplete="off"
          spellCheck={false}
          value={shown}
          aria-invalid={showError || undefined}
          aria-describedby={showError || help ? messageId : undefined}
          onFocus={(e) => {
            setDraft(shown);
            setFocused(true);
            const input = e.currentTarget;
            requestAnimationFrame(() => input.select());
          }}
          onBlur={() => {
            setFocused(false);
            setTouched(true);
            clearTimeout(timer.current);
          }}
          onChange={(e) => {
            const text = e.target.value;
            setDraft(text);
            onChange(parseNumber(text, locale));
            clearTimeout(timer.current);
            timer.current = setTimeout(() => setTouched(true), 600);
          }}
          className="num h-full min-w-0 flex-1 bg-transparent text-body text-text-primary outline-none lg:text-body-lg"
        />
        {suffix && (
          <span aria-hidden="true" className="shrink-0 text-text-secondary">
            {suffix}
          </span>
        )}
        {showError && <CircleAlert size={16} aria-hidden="true" className="shrink-0 text-danger" />}
      </div>
      {(showError || help) && (
        <p
          id={messageId}
          className={cn('mt-1.5 flex items-start gap-1 text-footnote', inline && 'basis-full', showError ? 'text-danger' : 'text-text-secondary')}
        >
          {showError && error ? (
            <>
              <CircleAlert size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
              {errorText(error, kind)}
            </>
          ) : (
            help
          )}
        </p>
      )}
    </div>
  );
}
