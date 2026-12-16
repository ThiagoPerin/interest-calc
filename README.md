# Interest Calc

**Interest Calc** is a compound interest calculator that answers the questions about your financial future in one place: how much you'll have, when you'll reach a goal and when you can live off your investments. In today's money, without ads, without sign-up and with tested results.

> **PT-BR:** calculadora de juros compostos bilíngue (português e inglês). Responde "quanto terei em N anos?", "quando chego a R$ 1 milhão?", "quanto preciso aportar?" e "quando vivo de renda?", com opção de ver tudo em valores de hoje (descontada a inflação). Sem anúncios e sem cadastro. Os valores são brutos, antes de impostos e taxas, e a simulação é educativa, não é recomendação de investimento.

## Features

- **Calculator:** final balance, total invested and total interest; stacked area chart (invested vs. interest) and a yearly table.
- **Wealth goal:** *when will I reach it?* (time, estimated month/year and milestones such as 100K, 250K, 500K and 1M) and *how much should I invest?* (required monthly contribution for a deadline).
- **Passive income:** wealth needed for a desired monthly income, when you get there and how much income your wealth generates, based on a configurable withdrawal rate (default 4%, the "4% rule").
- **Compare scenarios:** 2 or 3 scenarios side by side, with overlaid lines and the difference vs. scenario A.
- **Today's money:** one global switch that removes inflation from every section (contributions rise with inflation every year).
- Bilingual (Portuguese and English); the currency follows the language (R$ 1.234,56 / $1,234.56).
- Inputs are shared across sections and remembered in the browser.
- Automatic light and dark theme, keyboard and screen reader support, reduced motion support.

### How the math works

- Monthly compounding; contributions at the **end** of each month.
- Equivalent rates: a yearly rate is converted with `(1 + i)^(1/12) − 1` (never divided by 12).
- Real rate: `(1 + nominal) / (1 + inflation) − 1`.
- One month-by-month engine (`src/lib/finance.ts`) powers every section; the closed formula is only used as a test oracle.
- Gross values, before taxes and fees.

## Routes

| Section | Portuguese | English |
|---|---|---|
| Calculator | `/pt` | `/en` |
| Wealth goal | `/pt/meta` | `/en/goal` |
| Passive income | `/pt/renda` | `/en/income` |
| Compare scenarios | `/pt/comparar` | `/en/compare` |

`/` redirects to the browser language (Portuguese is the default). All pages are statically generated.

## Tech stack

- [Next.js](https://nextjs.org/) 16 (App Router) + React 19 + TypeScript
- [Tailwind CSS](https://tailwindcss.com/) 4 with CSS variables as design tokens
- [Recharts](https://recharts.org/) for charts (loaded only in the browser)
- [Lucide](https://lucide.dev/) icons
- [Vitest](https://vitest.dev/) for unit tests, ESLint for linting
- [Vercel Analytics](https://vercel.com/docs/analytics)

## Getting started

Requirements: Node.js 20.9 or newer.

```bash
git clone https://github.com/ThiagoPerin/interest-calc.git
cd interest-calc
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

```bash
npm test           # unit tests (Vitest)
npm run lint       # ESLint
npm run typecheck  # TypeScript
npm run build      # production build
npm start          # serve the production build
```

## Project structure

```
src/
  app/                  Next.js routes (/[locale] and /[locale]/[section]) and global CSS (design tokens)
  components/
    charts/             Recharts charts, legend, tooltip, lazy loading
    forms/              Money, rate and period fields
    global/             "Today's money" strip
    layout/             Nav bar, tab bar, language switch, footer
    sections/           Calculator, Goal, Income and Compare screens
    tables/             Yearly table
    ui/                 Base components (number field, segmented control, cards, switch, slider...)
  hooks/                Debounce, media query, client-only date
  i18n/                 PT/EN dictionaries, routes and metadata
  lib/                  Pure calculation engine, formatting, parsing and validation (with tests)
  state/                Shared inputs, scenarios and derived values
docs/equipe/            Briefing, scope, design and decision log (Portuguese)
```

## Tests

The calculation engine is covered by the reference examples E1 to E10 from `docs/equipe/01-escopo.md` and by edge cases (0% rate, negative real rate, unreachable goals, huge values). Formatting, bilingual number parsing, validation, routes and translation key parity are tested too.

```bash
npm test
```

## Licenses

Every dependency is free and open source software under OSI-approved licenses (mostly MIT, ISC and Apache-2.0; also BSD, MPL-2.0 for the CSS toolchain and LGPL-3.0 for the optional image library used by Next.js). Browser compatibility data (`caniuse-lite`) is CC-BY-4.0. The LinkedIn and GitHub icons come from [Font Awesome Free](https://fontawesome.com/license/free) (icons under CC BY 4.0). No fonts are downloaded: the app uses the system font stack.

## Author

Thiago Perin · [LinkedIn](https://www.linkedin.com/in/thiagoperinfelipedacruz/) · [GitHub](https://github.com/ThiagoPerin/interest-calc)
