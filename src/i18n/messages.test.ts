import { describe, expect, it } from 'vitest';
import { MESSAGES, interpolate } from './messages';
import { SECTIONS, SECTION_SLUGS, sectionFromPathname, sectionFromSlug, sectionHref } from './routes';

function keys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    typeof v === 'object' && v !== null ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  );
}

function placeholders(obj: object): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  const walk = (o: object, prefix: string) => {
    for (const [k, v] of Object.entries(o)) {
      if (typeof v === 'object' && v !== null) walk(v, `${prefix}${k}.`);
      else out[`${prefix}${k}`] = [...String(v).matchAll(/\{(\w+)\}/g)].map((x) => x[1]).sort();
    }
  };
  walk(obj, '');
  return out;
}

describe('i18n (CA6.2)', () => {
  it('PT e EN têm o mesmo conjunto de chaves', () => {
    expect(keys(MESSAGES.en).sort()).toEqual(keys(MESSAGES.pt).sort());
  });
  it('PT e EN usam os mesmos placeholders em cada chave', () => {
    expect(placeholders(MESSAGES.en)).toEqual(placeholders(MESSAGES.pt));
  });
  it('nenhum texto vazio', () => {
    for (const locale of ['pt', 'en'] as const) {
      const empty = Object.entries(placeholders(MESSAGES[locale])).filter(([k]) => {
        const value = k.split('.').reduce<unknown>((o, p) => (o as Record<string, unknown>)[p], MESSAGES[locale]);
        return String(value).trim() === '';
      });
      expect(empty).toEqual([]);
    }
  });
  it('interpolate', () => {
    expect(interpolate('Valor final em {n}', { n: '10 anos' })).toBe('Valor final em 10 anos');
    expect(interpolate('{a} e {b}', { a: 1 })).toBe('1 e {b}');
  });
});

describe('rotas', () => {
  it('cada seção tem uma rota distinta por idioma', () => {
    expect(SECTIONS.map((s) => sectionHref('pt', s))).toEqual(['/pt', '/pt/meta', '/pt/renda', '/pt/comparar']);
    expect(SECTIONS.map((s) => sectionHref('en', s))).toEqual(['/en', '/en/goal', '/en/income', '/en/compare']);
  });
  it('slug ↔ seção', () => {
    expect(sectionFromSlug('pt', 'meta')).toBe('goal');
    expect(sectionFromSlug('pt', 'goal')).toBeUndefined();
    expect(sectionFromSlug('en', '')).toBeUndefined();
    expect(sectionFromPathname('en', '/en/compare')).toBe('compare');
    expect(sectionFromPathname('pt', '/pt')).toBe('calculator');
  });
  it('slugs são únicos por idioma', () => {
    for (const locale of ['pt', 'en'] as const) {
      const slugs = Object.values(SECTION_SLUGS[locale]);
      expect(new Set(slugs).size).toBe(slugs.length);
    }
  });
});
