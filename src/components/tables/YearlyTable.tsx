'use client';

import { ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { TodayBadge } from '@/components/ui/TodayBadge';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useI18n } from '@/i18n/I18nProvider';
import { cn } from '@/lib/cn';
import type { YearRow } from '@/lib/finance';
import { formatCurrency, formatDuration } from '@/lib/format';

const PAGE = 30;

/**
 * Tabela anual (02-design.md, 4.11): recolhida no mobile e aberta no desktop; 1ª coluna fixa
 * com rolagem horizontal; mostra 30 anos e oferece "Mostrar todos". A última linha é igual aos cards.
 */
export function YearlyTable({ rows, today }: { rows: YearRow[]; today: boolean }) {
  const { locale, m, t } = useI18n();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [openChoice, setOpenChoice] = useState<boolean | null>(null);
  const [showAll, setShowAll] = useState(false);
  const open = openChoice ?? isDesktop;
  const titleId = useId();
  const regionId = useId();
  const visible = showAll ? rows : rows.slice(0, PAGE);
  const money = (v: number) => formatCurrency(v, locale);
  const last = rows[rows.length - 1];
  const totalLabel = last ? formatDuration(last.month, locale) : '';

  return (
    <Card
      title={m.table.title}
      titleId={titleId}
      badge={today ? <TodayBadge /> : undefined}
      actions={
        <Button aria-expanded={open} aria-controls={regionId} onClick={() => setOpenChoice(!open)}>
          {open ? m.table.hide : t(m.table.show, { n: totalLabel })}
          <ChevronDown
            size={16}
            aria-hidden="true"
            className={cn('transition-transform duration-[var(--duration-base)]', open && 'rotate-180')}
          />
        </Button>
      }
    >
      <div id={regionId} hidden={!open}>
        <div className="relative">
          <div className="overflow-x-auto">
            <table className="num w-full border-collapse text-right text-footnote lg:text-subheadline">
              <caption className="sr-only">
                {m.table.caption}
                {today ? ` (${m.badge.today})` : ''}
              </caption>
              <thead>
                <tr className="text-footnote font-semibold text-text-secondary">
                  <th scope="col" className="sticky left-0 bg-surface py-2 pr-3 text-left font-semibold">
                    {m.table.year}
                  </th>
                  {[m.table.contributions, m.table.interest, m.table.invested, m.table.totalInterest, m.table.balance].map(
                    (h) => (
                      <th key={h} scope="col" className="px-3 py-2 font-semibold whitespace-nowrap">
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {visible.map((r) => {
                  const isLast = r === last;
                  return (
                    <tr
                      key={r.month}
                      className={cn(
                        'border-t border-separator [@media(hover:hover)]:hover:bg-accent-tint/50',
                        isLast && 'font-semibold',
                      )}
                    >
                      <th scope="row" className="sticky left-0 bg-surface py-2 pr-3 text-left font-[inherit] whitespace-nowrap">
                        {r.month % 12 === 0 ? r.year : formatDuration(r.month, locale, 'short')}
                      </th>
                      <td className="px-3 py-2 whitespace-nowrap">{money(r.contributions)}</td>
                      <td className="px-3 py-2 whitespace-nowrap">{money(r.interest)}</td>
                      <td className="px-3 py-2 whitespace-nowrap">{money(r.invested)}</td>
                      <td className="px-3 py-2 whitespace-nowrap">{money(r.totalInterest)}</td>
                      <td className="py-2 pl-3 whitespace-nowrap">{money(r.balance)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-4 bg-linear-to-l from-surface to-transparent lg:hidden"
          />
        </div>
        {!showAll && rows.length > PAGE && (
          <Button className="mt-2" onClick={() => setShowAll(true)}>
            {t(m.table.showAll, { n: Math.ceil(last.month / 12) })}
          </Button>
        )}
      </div>
    </Card>
  );
}
