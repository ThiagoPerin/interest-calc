# 02 — Design da v2 (design system + telas)

Data: 2026-12-16 · Autor: Designer de Produto · Status: **proposta; 4 escolhas estéticas aguardam o cliente (seção 11)**
Entradas: `00-briefing.md`, `01-escopo.md`, `decisoes.md`, `src/App.tsx`, `src/components/**`, `tailwind.config.js`.
Referência principal: Apple Human Interface Guidelines (HIG). Apoio pontual: Material 3 (estados de componentes) e One UI (alcance com uma mão).

Convenção: **[cliente]** = escolha estética em aberto (seção 11). Onde há uma recomendação, o documento já está escrito com ela; trocar é só mudar o token indicado.

---

## 1. Princípios (HIG aplicada a este app)

| Princípio HIG | Como aparece aqui |
|---|---|
| **Clareza** | Cada tela responde **uma pergunta** e mostra **um número herói** (o maior da tela). Rótulos sempre visíveis, unidades explícitas ("% ao ano", "R$/mês"), números tabulares alinhados. Nada de "Results:" genérico. |
| **Deferência** | Os números e o gráfico são o conteúdo; a interface recua. Fundo neutro, cards brancos (ou grafite-ameixa no escuro), **um único momento de marca por tela** (o card herói com o gradiente roxo da paleta). O roxo não pinta fundos inteiros como hoje; vira **cor de destaque** (foco, seleção, links, ação). |
| **Profundidade** | Três planos: fundo → cards agrupados → barra de navegação de vidro translúcido (backdrop-blur) que deixa o conteúdo passar por baixo ao rolar. Tooltips e popovers ficam num plano elevado. Movimento curto e com propósito (troca de modo, entrada do gráfico), desligado com `prefers-reduced-motion`. |

Regras práticas derivadas:
1. Sem botão "Calcular": o resultado **recalcula ao editar** (debounce de 300 ms), como os controles da Apple (manipulação direta). Entradas inválidas não atualizam o resultado (V1).
2. Campos já vêm preenchidos com o exemplo padrão (V4), para o gráfico aparecer no primeiro acesso. Há um botão "Restaurar exemplo".
3. Cor nunca é o único portador de significado: séries de gráfico também usam tracejado e rótulo, e os estados também usam ícone e texto.

---

## 2. Tokens

Implementação: variáveis CSS em `:root`. O tema claro é o padrão e o escuro vem de `@media (prefers-color-scheme: dark)`. Nomes com prefixo `--color-*` / `--font-*` / `--radius-*`, compatíveis com o `@theme` do Tailwind v4 (ou com `theme.extend` apontando para `var(...)` no Tailwind v3). Declarar `color-scheme: light dark` no `:root` e duas `<meta name="theme-color">` (claro `#F5F5F7`, escuro `#0E0A1A`) com `media`.

### 2.1 Cores: origem na paleta atual

| Paleta atual | Papel na v2 |
|---|---|
| `main-purple #2B1464` | Ponto inicial do gradiente do card herói e do ícone (logo). Também tinge o fundo escuro (`#0E0A1A` e `#1A1430` são o `#2B1464` escurecido). |
| roxo `#6B21A8` | **Destaque no tema claro** (texto de link, foco, seleção, preenchimento de botão) e fim do gradiente herói. |
| `purple-700 #7E22CE` | Preenchimento de botão/chave no tema escuro (texto branco). Alternativa de destaque mais vivo no claro **[cliente]**. |
| `chart-blue #008FFB` | Série "Total investido" e Cenário A (no claro, escurecida para `#0070CC` para ter contraste sobre branco). |
| `chart-green #00E396` | Série "Juros"/"Renda" e Cenário C (no claro, `#00A06B`). |
| `header-orange #F4A261` | Cenário B, linha da meta/renda desejada (no claro, `#D07A22`) e cor de **aviso** no escuro. |
| `header-turquoise #2a9d8f` | Cor de **sucesso** no escuro (no claro, `#1F7A70`). |

As três cores de série (azul, laranja e verde-azulado) correspondem ao conjunto Okabe-Ito, que é seguro para daltonismo. Por isso a paleta atual serve aos gráficos com poucos ajustes de luminosidade.

### 2.2 Variáveis CSS

```css
:root {
  color-scheme: light dark;

  /* Fundos e superfícies */
  --color-bg:               #F5F5F7;  /* fundo agrupado da página */
  --color-surface:          #FFFFFF;  /* cards */
  --color-surface-elevated: #FFFFFF;  /* tooltip, popover (com sombra) */
  --color-fill:             #F5F5F7;  /* fundo de campo de texto */
  --color-fill-secondary:   #EBEBF0;  /* trilho do segmented control */
  --color-nav-material:     rgba(245, 245, 247, 0.72); /* barra de vidro */

  /* Separadores e bordas */
  --color-separator:        #E3E3E8;  /* hairline decorativa, grid do gráfico */
  --color-border-field:     #8E8E93;  /* borda de campo e trilho "desligado" da chave: 3,26:1 sobre branco */

  /* Texto */
  --color-text-primary:     #1D1D1F;
  --color-text-secondary:   #6E6E73;
  --color-text-tertiary:    #86868B;  /* só desabilitado/decorativo (ver 2.3) */
  --color-text-on-accent:   #FFFFFF;

  /* Destaque (roxo) */
  --color-accent:           #6B21A8;  /* texto/ícone/foco/seleção */
  --color-accent-fill:      #6B21A8;  /* fundo de botão e chave ligada */
  --color-accent-fill-hover:#5A1B8E;
  --color-accent-fill-press:#4A1675;
  --color-accent-tint:      rgba(107, 33, 168, 0.12); /* fundo do selo, linha selecionada */

  /* Semânticas (texto e ícone); fundo do card de estado = mesma cor a 10% */
  --color-success:          #1F7A70;
  --color-warning:          #9A4A0F;
  --color-danger:           #C0362C;
  --color-info:             var(--color-accent);

  /* Card herói (igual nos dois temas) */
  --gradient-hero:          linear-gradient(135deg, #2B1464 0%, #6B21A8 100%);
  --color-hero-text:        #FFFFFF;
  --color-hero-text-secondary: rgba(255, 255, 255, 0.72);

  /* Séries de gráfico */
  --color-chart-invested:   #0070CC;  /* azul (de #008FFB) */
  --color-chart-interest:   #00A06B;  /* verde (de #00E396) */
  --color-chart-scenario-a: #0070CC;
  --color-chart-scenario-b: #D07A22;  /* laranja (de #F4A261) */
  --color-chart-scenario-c: #00A06B;
  --color-chart-target:     #D07A22;  /* linha de meta / renda desejada */
  --color-chart-marker:     var(--color-accent); /* ponto "você chega aqui" */
  --color-chart-grid:       var(--color-separator);
  --color-chart-axis:       var(--color-text-secondary);

  /* Foco */
  --color-focus-ring:       var(--color-accent);
}

@media (prefers-color-scheme: dark) {
  :root {
    --color-bg:               #0E0A1A;
    --color-surface:          #1A1430;
    --color-surface-elevated: #241C3D;
    --color-fill:             #241C3D;
    --color-fill-secondary:   #241C3D;
    --color-nav-material:     rgba(14, 10, 26, 0.72);

    --color-separator:        rgba(255, 255, 255, 0.08);
    --color-border-field:     #6F6A82;  /* 3,42:1 sobre a superfície */

    --color-text-primary:     #F5F5F7;
    --color-text-secondary:   #A9A6B8;
    --color-text-tertiary:    #6F6A82;
    --color-text-on-accent:   #FFFFFF;

    --color-accent:           #C084FC;  /* texto/ícone/foco: roxo claro legível */
    --color-accent-fill:      #7E22CE;  /* fundo de botão com texto branco */
    --color-accent-fill-hover:#9333EA;
    --color-accent-fill-press:#6B21A8;
    --color-accent-tint:      rgba(192, 132, 252, 0.16);

    --color-success:          #2A9D8F;  /* turquesa original */
    --color-warning:          #F4A261;  /* laranja original */
    --color-danger:           #FF6B6B;

    --color-chart-invested:   #008FFB;  /* cores originais da paleta */
    --color-chart-interest:   #00E396;
    --color-chart-scenario-a: #008FFB;
    --color-chart-scenario-b: #F4A261;
    --color-chart-scenario-c: #00E396;
    --color-chart-target:     #F4A261;
  }
}

/* Aumentar contraste (preferência do sistema) */
@media (prefers-contrast: more) {
  :root { --color-separator: #8E8E93; --color-text-secondary: #3A3A3F; --color-text-tertiary: #6E6E73; }
}
@media (prefers-contrast: more) and (prefers-color-scheme: dark) {
  :root { --color-separator: #6F6A82; --color-text-secondary: #D4D1E0; --color-text-tertiary: #A9A6B8; }
}
```

Sombras (só no tema claro; no escuro a profundidade vem da superfície mais clara e de uma borda de 1px `rgba(255,255,255,0.06)`):

```css
:root {
  --shadow-card:     0 1px 2px rgba(17, 12, 46, 0.04), 0 4px 16px rgba(17, 12, 46, 0.06);
  --shadow-elevated: 0 8px 32px rgba(17, 12, 46, 0.16);
  --shadow-thumb:    0 1px 3px rgba(0, 0, 0, 0.12), 0 0 0 0.5px rgba(0, 0, 0, 0.04); /* indicador do segmented */
}
@media (prefers-color-scheme: dark) {
  :root {
    --shadow-card: none;      /* + border: 1px solid rgba(255,255,255,0.06) */
    --shadow-elevated: 0 8px 32px rgba(0, 0, 0, 0.5);
    --shadow-thumb: 0 1px 3px rgba(0, 0, 0, 0.4);
  }
}
```

### 2.3 Contraste (WCAG 2.2 AA)

Calculado pela fórmula de luminância relativa da WCAG, à mão e com arredondamento na 2ª casa. Exigência: texto normal ≥ 4,5:1; texto grande (≥ 24px, ou ≥ 18,66px em negrito) ≥ 3:1; componentes e objetos gráficos ≥ 3:1. O front-end pode conferir com qualquer verificador.

**Tema claro**

| Par | Razão | Uso permitido |
|---|---|---|
| texto primário `#1D1D1F` / superfície `#FFFFFF` | **16,83** | tudo |
| texto primário / fundo `#F5F5F7` | **15,46** | tudo |
| texto secundário `#6E6E73` / `#FFFFFF` | **5,07** | texto normal |
| texto secundário / `#F5F5F7` | **4,66** | texto normal |
| texto terciário `#86868B` / `#FFFFFF` | 3,62 | **só** desabilitado, decorativo ou texto ≥ 24px. Nunca informação essencial |
| destaque `#6B21A8` / `#FFFFFF` | **8,72** | links, rótulo selecionado, ícones |
| destaque `#6B21A8` / `#F5F5F7` | **8,01** | idem |
| branco / preenchimento `#6B21A8` | **8,72** | texto de botão |
| destaque `#6B21A8` / selo (tint 12% sobre branco ≈ `#EDE4F5`) | **7,07** | selo "valores de hoje" |
| sucesso `#1F7A70` / `#FFFFFF` · / `#F5F5F7` | **5,15** · **4,73** | texto/ícone |
| aviso `#9A4A0F` / `#FFFFFF` · / `#F5F5F7` | **6,25** · **5,74** | texto/ícone |
| erro `#C0362C` / `#FFFFFF` · / `#F5F5F7` | **5,52** · **5,07** | texto/ícone |
| borda de campo `#8E8E93` / `#FFFFFF` | **3,26** | contorno de componente (1.4.11) |
| série azul `#0070CC` / `#FFFFFF` | **5,01** | linha/área |
| série verde `#00A06B` / `#FFFFFF` | **3,36** | linha/área |
| série laranja `#D07A22` / `#FFFFFF` | **3,24** | linha/área |
| card herói: branco / `#2B1464` · / `#6B21A8` | **15,14** · **8,72** | número herói |
| card herói: branco 72% (≈ `#C4BDD4`) / pior ponta `#6B21A8` | **4,81** | texto secundário no herói |

**Tema escuro**

| Par | Razão | Uso permitido |
|---|---|---|
| texto primário `#F5F5F7` / superfície `#1A1430` | **16,25** | tudo |
| texto primário / fundo `#0E0A1A` | **17,91** | tudo |
| texto primário / elevado `#241C3D` | **14,74** | tooltip |
| texto secundário `#A9A6B8` / `#1A1430` · / `#0E0A1A` · / `#241C3D` | **7,44** · **8,20** · **6,75** | texto normal |
| texto terciário `#6F6A82` / `#1A1430` | 3,42 | só desabilitado/decorativo/≥ 24px |
| destaque `#C084FC` / `#1A1430` · / `#0E0A1A` · / `#241C3D` | **6,70** · **7,38** · **6,07** | links, seleção, foco |
| branco / preenchimento `#7E22CE` | **6,98** | botão, chave ligada |
| branco / hover `#9333EA` | **5,38** | botão em hover |
| destaque `#C084FC` / selo (tint 16% ≈ `#352651`) | **5,14** | selo |
| sucesso `#2A9D8F` / `#1A1430` | **5,32** | texto/ícone |
| aviso `#F4A261` / `#1A1430` | **8,58** | texto/ícone |
| erro `#FF6B6B` / `#1A1430` | **6,38** | texto/ícone |
| borda de campo `#6F6A82` / `#1A1430` | **3,42** | contorno de componente |
| série azul `#008FFB` · verde `#00E396` · laranja `#F4A261` / `#1A1430` | **5,33** · **10,47** · **8,58** | linhas/áreas |

Nota: `#F4A261` (2,06:1) e `#00E396` (1,69:1) **não** podem ser usados como texto ou linha sobre branco. Por isso existem as variantes escurecidas do tema claro.

### 2.4 Tipografia

Pilha de fontes (sistema, sem download e livre de licença; SF Pro **não** é embarcada, só usada quando o sistema já a tem):

```css
--font-sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display",
             "Segoe UI Variable", "Segoe UI", Roboto, "Helvetica Neue", Arial,
             "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji";
```

Alternativa **[cliente]**: Inter (SIL OFL 1.1), auto-hospedada via `next/font/local` ou `next/font/google`, para ter a mesma aparência em Windows/Android (seção 11, D4).

**Números:** todo valor numérico (cards, tabela, eixos, tooltip, campos) usa `font-variant-numeric: tabular-nums;`. Classe utilitária `.num`. Segoe UI, SF e Roboto suportam.

Escala (mobile → desktop ≥ 1024px). Altura de linha em px.

| Token | Mobile | Desktop | Peso | Tracking | Uso |
|---|---|---|---|---|---|
| `--text-hero` | 40/44 | 56/60 | 700 | -0.02em | número herói (tabular) |
| `--text-large-title` | 30/36 | 34/41 | 700 | -0.01em | título da seção |
| `--text-title1` | 28/34 | 28/34 | 700 | -0.01em | métrica grande secundária |
| `--text-title2` | 22/28 | 22/28 | 600 | 0 | valor de card de métrica |
| `--text-title3` | 20/25 | 20/25 | 600 | 0 | título de card ("Evolução", "Tabela anual") |
| `--text-headline` | 17/22 | 17/22 | 600 | 0 | nome do app, título de card de estado |
| `--text-body` | 17/24 | 16/24 | 400 | 0 | texto corrido, **valor de campo (mín. 16px para o iOS não dar zoom)** |
| `--text-subheadline` | 15/20 | 15/20 | 400/600 | 0 | rótulo de campo (600), corpo de card de estado |
| `--text-footnote` | 13/18 | 13/18 | 400 | 0 | notas de premissa, legenda, tabela no mobile, ajuda do campo |
| `--text-caption` | 12/16 | 12/16 | 500 | 0.01em | selo, eixos do gráfico, rótulo da tab bar (10–11 no iOS; aqui 12 para legibilidade) |

Regra do número herói: se a string formatada tiver mais de 14 caracteres (ex.: `R$ 1.234.567.890,12`), descer para `--text-title1`. Acima de 1e15, usar a forma compacta da regra 4.9 do escopo. O número nunca quebra linha (`white-space: nowrap`).

### 2.5 Espaçamento, grid e raios

- Base de **4px**. Escala: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64` (`--space-1` … `--space-16`, com os mesmos números do Tailwind).
- Margem da página: 16 (mobile) · 24 (≥ 640) · 32 (≥ 1024). Gap entre cards: 16 (mobile) · 24 (desktop). Padding interno do card: 16 (mobile) · 24 (desktop).
- Raios:

| Token | Valor | Uso |
|---|---|---|
| `--radius-xs` | 6px | selo, swatch de legenda (3px) |
| `--radius-sm` | 8px | indicador do segmented, botões pequenos |
| `--radius-md` | 10px | campo de texto, trilho do segmented, botão |
| `--radius-lg` | 16px | cards |
| `--radius-xl` | 22px | card herói (destaque sutil) |
| `--radius-full` | 9999px | chave (switch), slider, pílulas |

### 2.6 Material (vidro translúcido)

Barra superior e tab bar inferior:

```css
.material-bar {
  background: var(--color-nav-material);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  backdrop-filter: saturate(180%) blur(20px);
  border-bottom: 0.5px solid var(--color-separator); /* tab bar: border-top */
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .material-bar { background: var(--color-bg); }
}
@media (prefers-reduced-transparency: reduce) {
  .material-bar { background: var(--color-bg); backdrop-filter: none; -webkit-backdrop-filter: none; }
}
```

A hairline só aparece depois que o conteúdo rola por baixo da barra (como no iOS). No topo da página a barra se funde ao fundo.

### 2.7 Movimento

| Token | Valor | Uso |
|---|---|---|
| `--duration-fast` | 150ms | hover, cor, opacidade, troca de número herói (crossfade) |
| `--duration-base` | 250ms | indicador do segmented deslizando, abrir/fechar disclosure, entrada de card de estado |
| `--duration-slow` | 400ms | animação de entrada do gráfico (só na montagem e na troca de seção) |
| `--ease-standard` | `cubic-bezier(0.25, 0.1, 0.25, 1)` | geral |
| `--ease-spring` | `cubic-bezier(0.32, 0.72, 0, 1)` | indicador do segmented, chave |

- Ao digitar, o gráfico **não** reanima do zero. Ele transiciona em 250ms ou fica sem animação (`isAnimationActive` só na montagem). Números não fazem animação de "contagem".
- `@media (prefers-reduced-motion: reduce)`: todas as durações viram `0.01ms`, os gráficos recebem `isAnimationActive={false}` e o skeleton não pisca.

---

## 3. Layout e navegação

### 3.1 Estrutura

```mermaid
flowchart LR
  subgraph Global
    NAV[Barra superior de vidro: logo, seções, idioma]
    STRIP[Faixa global: Valores de hoje + inflação]
    FOOT[Rodapé: aviso + LinkedIn/GitHub]
  end
  NAV --> C[Calculadora /]
  NAV --> M[Meta de patrimônio]
  NAV --> R[Renda passiva]
  NAV --> X[Comparar cenários]
  C <-. entradas compartilhadas .-> M
  M <-. entradas compartilhadas .-> R
  R <-. entradas compartilhadas .-> X
```

Rotas sugeridas (o front-end decide): `/pt`, `/pt/meta`, `/pt/renda`, `/pt/comparar` e `/en`, `/en/goal`, `/en/income`, `/en/compare`. Rotas distintas por seção também atendem à métrica de uso do escopo (pageviews por rota).

### 3.2 Navegação por breakpoint

| Largura | Barra superior (52px, vidro, sticky) | Navegação entre seções |
|---|---|---|
| **< 768px** (mobile, 375 como referência; 320 deve funcionar) | Logo + "Interest Calc" à esquerda; seletor de idioma à direita | **Tab bar inferior** de vidro, fixa: 4 itens com ícone + rótulo, altura 49px + `env(safe-area-inset-bottom)`. Alcance com uma mão (HIG/One UI). |
| **≥ 768px** (tablet/desktop) | Logo + nome à esquerda; **navegação em forma de segmented control** ao centro (4 itens); idioma à direita | Na barra superior. Sem tab bar. |

Recomendação para desktop: navegação no topo. A sidebar fica como alternativa **[cliente]** (seção 11, D3).

Ícones (lucide-react, licença ISC; tamanho 22px na tab bar e 18px no topo, traço 1.75):
Calculadora `Calculator` · Meta `Target` · Renda passiva `HandCoins` · Comparar `GitCompareArrows` · info `Info` · sucesso `CircleCheck` · aviso `TriangleAlert` · erro `CircleAlert` · duplicar `Copy` · remover `Trash2` · adicionar `Plus` · restaurar `RotateCcw` · disclosure `ChevronDown`. LinkedIn e GitHub: manter os SVGs já existentes em `src/assets/` (inline). As marcas não dependem do lucide.

### 3.3 Seletor de idioma

Segmented control compacto **"PT | EN"** na barra superior (2 itens, um toque, estado sempre visível). `role="radiogroup"` com `aria-label="Idioma / Language"`. Trocar o idioma atualiza `<html lang>`, textos, formato e moeda, sem perder entradas (CA6.1). Quando o idioma muda por rota, o item navega para a rota equivalente.

### 3.4 Faixa global "Valores de hoje"

Fica logo abaixo do título de **todas** as seções, sempre na mesma posição e com largura total do conteúdo. Ela é global e não pertence ao formulário de uma seção.

```
Desligada:  [ ◯ ] Mostrar em valores de hoje                         (i)
Ligada:     [ ● ] Mostrar em valores de hoje   Inflação [ 4,5 ] % a.a.   Taxa real ≈ 5,26% a.a.
            Aportes reajustados pela inflação todo ano. Tudo em dinheiro de hoje.
```

- Componente: card baixo (`--color-surface`, raio 16, padding 12/16). Chave + rótulo à esquerda.
- Ligada: aparece o campo de inflação (largura 96px) e a leitura da taxa real (Footnote, secundária), com transição de altura de 250ms. No mobile, o campo e a taxa real descem para uma 2ª linha.
- O botão (i) abre um popover com a explicação curta (microcopy na seção 9).
- Taxa real negativa: a leitura fica em `--color-warning` com ícone, e a seção mostra o card de estado "Rendimento real negativo".

### 3.5 Grid e largura

- Conteúdo com `max-width: 1120px`, centralizado.
- **< 640:** 1 coluna. Campos do formulário em 1 coluna.
- **640–1023:** 1 coluna; campos do formulário em grid de 2 colunas; métricas secundárias lado a lado.
- **≥ 1024:** grid de 12 colunas, gap 24. **Coluna de entradas = 4 colunas (≈ 352px), `position: sticky; top: 52 + 24px`**. Resultados = 8 colunas. Em "Comparar", os cenários ocupam a largura toda (ver 5.4).
- Ordem no DOM = ordem visual = ordem de leitura: título → faixa global → entradas → herói → métricas → gráfico → notas → tabela → rodapé.
- Rodapé: padding inferior extra de 49px + safe area no mobile (para não ficar sob a tab bar).

### 3.6 Rodapé

```
Simulação educativa, não é recomendação de investimento.
Valores brutos, antes de impostos e taxas. Rentabilidade passada não garante resultados futuros.
[in] LinkedIn   [gh] Código no GitHub
```
Footnote, secundária, centralizado, separador hairline acima. Links: `https://www.linkedin.com/in/thiagoperinfelipedacruz/` e `https://github.com/ThiagoPerin/interest-calc`, com `rel="noopener"`, alvo de 44px de altura, ícone 18px + texto. Sem anúncios.

---

## 4. Componentes

Estados padrão de todo controle interativo: **padrão · hover (só `@media (hover: hover)`) · foco (`:focus-visible`) · pressionado · desabilitado (opacidade 0.4, `cursor: not-allowed`, `aria-disabled`) · erro (quando aplicável)**.

### 4.1 Campo numérico (`NumberField`)

```
Valor inicial                                   ← rótulo: Subheadline 600, primário
┌──────────────────────────────────────────┐
│ R$  10.000,00                            │   ← 44px de altura, raio 10
└──────────────────────────────────────────┘
Ajuda opcional / erro                           ← Footnote
```

- `<input type="text" inputmode="decimal" autocomplete="off">`. Não usar `type="number"`: ele quebra vírgula decimal e o parsing bilíngue (V3).
- **Prefixo** (R$ / US$ ou nada) dentro do campo, à esquerda, em texto secundário, `aria-hidden`; a unidade vai no rótulo acessível. **Sufixo** à direita, secundário: `%`, `anos`, `meses`, `/mês`.
- Valor: Body, primário, tabular, alinhado à esquerda. Sem foco, mostra com separador de milhar (`10.000,00`). Em foco, mantém o texto digitado e seleciona tudo ao focar por clique/toque.
- Fundo `--color-fill`, borda 1px `--color-border-field`, raio 10.
- Estados:
  - padrão: como acima;
  - hover: borda `--color-text-secondary`;
  - foco: borda 2px `--color-accent` + anel de foco (4.12);
  - erro: borda 2px `--color-danger`, ícone `CircleAlert` 16px à direita, mensagem abaixo em `--color-danger` com o ícone; `aria-invalid="true"` e `aria-describedby` apontando para a mensagem;
  - desabilitado: opacidade 0.4.
- Ajuda (texto secundário): taxa equivalente "≈ 0,80% ao mês" (H1.4). Quando há erro, a mensagem substitui a ajuda.
- Validação: aparece **ao sair do campo** ou depois de 600ms sem digitar. Não acusar erro no primeiro caractere.

**Variante com seletor de unidade** (taxa e prazo): o segmented control pequeno fica **na linha do rótulo, alinhado à direita**, e o campo ocupa a largura toda abaixo:

```
Taxa de juros                 [ Anual | Mensal ]
┌──────────────────────────────────────────┐
│ 10                                    %  │
└──────────────────────────────────────────┘
≈ 0,80% ao mês
```

### 4.2 Segmented control

Dois usos, com a mesma aparência e semântica diferente:

| Uso | Semântica |
|---|---|
| Opções de valor (Anual/Mensal, Anos/Meses, PT/EN) | `role="radiogroup"` + `role="radio"` / `aria-checked`. Tabindex itinerante: Tab entra no item selecionado e as setas ←/→ movem e selecionam. |
| Modos que trocam conteúdo (Meta: "Quando atinjo?" / "Quanto aportar?") | `role="tablist"` / `role="tab"` / `aria-selected` / `aria-controls` → `role="tabpanel"`. Setas movem, ativação automática. |
| Navegação entre seções (barra superior, desktop) | **Não** é radiogroup: `<nav aria-label="Seções">` com links `<a>` e `aria-current="page"` no ativo. Só o visual é de segmented. |

Visual: trilho `--color-fill-secondary`, raio 10, padding 2. O indicador (thumb) usa `--color-surface` (no escuro, `#3A2F5C` para destacar do trilho), raio 8 e `--shadow-thumb`, e desliza em 250ms com `--ease-spring`. Item selecionado: texto primário, peso 600. Não selecionado: texto secundário, 500. O estado é comunicado por indicador **e** peso **e** cor.
Altura: 32px com `pointer: fine` e **44px com `pointer: coarse`**. Os itens dividem a largura igualmente.
Hover em não selecionado: texto primário. Pressionado: thumb com escala 0.97.

### 4.3 Chave (switch) — "Valores de hoje"

- `<button role="switch" aria-checked>` com o rótulo visível ligado por `aria-labelledby`. Dimensão 51×31px (iOS), área de toque de 44px.
- Desligada: trilho `--color-border-field` (3,26:1 / 3,42:1) e botão branco. Ligada: trilho `--color-accent-fill`. Transição de 250ms com spring.
- Clicar no rótulo também alterna.

### 4.4 Slider (só onde a faixa é curta e contínua)

Usado **apenas** na taxa de retirada (1%–15%, passo 0,25%), pareado com um campo numérico de 88px à direita. Os dois ficam sincronizados.
`<input type="range">` estilizado: trilho de 4px `--color-fill-secondary`, parte preenchida `--color-accent-fill`, botão de 28px branco com `--shadow-thumb`, área de toque de 44px. `aria-valuetext="4% ao ano"`.
Marcas discretas em 3%, 4% e 6% (Caption, secundário), sem rótulos clicáveis.
Sem steppers e sem slider para dinheiro e prazo: valores monetários são digitados (a faixa vai de 0 a 1 bilhão, o que inviabiliza slider), e um stepper de ±1 ano não compensa o espaço que ocupa.

### 4.5 Botões

| Tipo | Visual | Uso |
|---|---|---|
| Preenchido | fundo `--color-accent-fill`, texto branco 600, raio 10, altura 44 | "Adicionar cenário", "Ligar valores de hoje" (ação dentro de card de estado) |
| Cinza (tinted) | fundo `--color-accent-tint`, texto `--color-accent` | "Duplicar" |
| Texto (plain) | sem fundo, texto `--color-accent`, altura 44 | "Restaurar exemplo", "Usar minha taxa real", "Mostrar tabela" |
| Destrutivo (texto) | texto `--color-danger` | "Remover cenário" |

Hover: preenchido usa `--color-accent-fill-hover`; texto ganha fundo `--color-accent-tint`. Pressionado: `-press` e escala 0.98. Desabilitado: opacidade 0.4.

### 4.6 Card herói (hero number)

```
╭──────────────────────────────────────────╮  ← --gradient-hero, raio 22, padding 24
│ Valor final em 10 anos   [Valores de hoje]│  ← Subheadline, branco 72% · selo invertido
│ R$ 225.801,28                             │  ← --text-hero, branco, tabular
│ Você investiu R$ 130.000,00 e ganhou      │  ← Subheadline, branco 72%
│ R$ 95.801,28 em juros.                    │
╰──────────────────────────────────────────╯
```

- Um por tela. É o único elemento com cor de marca em área grande.
- `aria-live="polite"` e `aria-atomic="true"` **somente** no bloco do número + rótulo, para anunciar o novo resultado depois do debounce.
- Estado vazio/inválido: gradiente com opacidade 0.5, número substituído por "—" e o texto "Ajuste os campos destacados para ver o resultado." (V1: nunca mostrar resultado velho ou inválido).
- Nunca exibe `NaN`/`Infinity`.

### 4.7 Card de métrica (secundário)

```
╭─────────────────────╮
│ ● Total investido   │  ← swatch 8px na cor da série + Footnote secundário
│ R$ 130.000,00       │  ← --text-title2, tabular
╰─────────────────────╯
```
Surface, raio 16, padding 16. Em grupo de 2 ou 3: 1 coluna < 640px, lado a lado ≥ 640px. O swatch amarra a métrica à série do gráfico. Sem ações (não é clicável).

### 4.8 Selo "Valores de hoje"

Pílula de 24px de altura, padding 0 8, raio 6, Caption 600, ícone `CalendarClock` 12px + "Valores de hoje" / "Today's money". Cores: fundo `--color-accent-tint`, texto `--color-accent`. Sobre o card herói: fundo `rgba(255,255,255,0.16)`, texto branco.
Aparece, **somente com a chave ligada**, no card herói, no título do card do gráfico, no título da tabela e no cabeçalho do tooltip (CA5.6). Com a chave desligada não há selo de "nominal". O padrão é nominal, e a nota de premissa cobre esse caso.

### 4.9 Nota de premissa

```
(i) Valores brutos, antes de impostos e taxas.
```
Footnote, `--color-text-secondary`, ícone `Info` 14px. Sem fundo. Fica no rodapé do card ao qual se refere (abaixo do gráfico ou da tabela). Pode ter um link de texto "Saiba mais" que abre um popover. Máximo de 2 linhas no desktop.

### 4.10 Card de estado

```
╭─▌──────────────────────────────────────────╮  ← barra de 3px à esquerda na cor do estado
│ ▌ (ícone) Título (Headline)                │
│ ▌ Corpo explicativo (Subheadline, secund.) │
│ ▌ [Ação em texto]                          │
╰─▌──────────────────────────────────────────╯
```
Fundo: cor do estado a 10% sobre a surface. Título e corpo usam as cores de texto padrão, e a cor do estado vai só no ícone e na barra lateral (assim o contraste fica garantido). `role="status"` (informativo) ou `role="alert"` (somente erro de validação, uma vez). Entrada com fade + 4px de deslocamento em 250ms.

| Variante | Ícone/cor | Quando |
|---|---|---|
| **Meta atingida / já atingida** | `CircleCheck` / success | Meta ≤ valor inicial (CA2.3, E9); aporte necessário 0 (CA2.4) |
| **Não atingida em 100 anos** | `TriangleAlert` / warning | CA2.5, CA3.5, E10 (mostra o patrimônio em 100 anos + ação "Calcular quanto aportar") |
| **Rendimento real negativo** | `TriangleAlert` / warning | Inflação > taxa (CA5.4) |
| **Valores nominais (renda)** | `Info` / accent | Renda passiva com a chave desligada + ação "Mostrar em valores de hoje" |
| **Erro de validação** | `CircleAlert` / danger | Resumo quando há ≥ 1 campo inválido, no lugar do herói: "Corrija 1 campo para ver o resultado." com link que foca o campo |

### 4.11 Tabela anual

- Card com título "Tabela anual" + selo (se ligado) + disclosure. **Recolhida por padrão no mobile e aberta no desktop.** O botão "Mostrar tabela (10 anos)" tem `aria-expanded`.
- Colunas (Calculadora): Ano · Aportes no ano · Juros no ano · Total investido · Juros acumulados · Patrimônio. Números alinhados à direita, tabulares, Subheadline (desktop) / Footnote (mobile). Cabeçalho em Footnote 600, secundário, `position: sticky; top: 52px` dentro do card.
- Linhas com separador hairline e sem zebra. Hover (desktop): fundo `--color-accent-tint` a 50%. A **última linha** fica em peso 600 e é idêntica aos cards (CA1.5).
- Mobile: a **1ª coluna (Ano) fica sticky** e as demais rolam na horizontal dentro do card, com um gradiente de 16px na borda direita indicando que há mais conteúdo. A tabela é `<table>` semântica com `<caption>` (pode ser visualmente oculta), `<th scope="col">` e `<th scope="row">` no ano.
- Com mais de 30 linhas, exibir 30 e oferecer "Mostrar todos os 100 anos" (evita uma página interminável no mobile).
- A visão mensal e o CSV (Could) entrariam como botões de texto no cabeçalho do card, sem layout novo.

### 4.12 Foco

```css
:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
  border-radius: inherit;
}
.hero :focus-visible { outline-color: #FFFFFF; }
```
Nunca usar `outline: none` sem substituto. Em campos, o foco também engrossa a borda (4.1).

### 4.13 Legenda de gráfico

Componente próprio, acima do gráfico e alinhado à esquerda (não o `<Legend>` padrão do Recharts). Cada item tem amostra + rótulo em Footnote secundário, com gap de 16.
- Séries de área: quadrado de 10px, raio 3, na cor da série.
- Séries de linha: segmento de 16×0 com a espessura e o **tracejado** da série (A contínua, B tracejada, C pontilhada), mais o nome do cenário.
- Linha de meta: segmento tracejado laranja + "Meta: R$ 1 mi".
A legenda não é interativa na v2 (não esconde séries). Isso evita um estado a mais sem ganho claro.

### 4.14 Skeleton (carregando)

O cálculo é síncrono, mas o Recharts deve ser carregado com `next/dynamic` (`ssr: false`). Enquanto carrega, a área do gráfico mostra um retângulo `--color-fill` com 3 linhas horizontais do grid e um shimmer de 1,2s (sem shimmer com reduced-motion). A altura é reservada (240/320px) para não haver salto de layout (CLS).

---

## 5. Telas

Comum a todas: barra superior → **título grande** (Large Title) + pergunta da seção (Body, secundário) → faixa global "Valores de hoje" → conteúdo → rodapé. Mobile: tab bar inferior.

### 5.1 Calculadora (início)

**Pergunta:** "Quanto terei em N anos?"
**Herói:** Valor final. **Métricas:** Total investido (azul) · Total em juros (verde). Com a chave ligada, o herói mostra o valor em valores de hoje (com selo) e a linha secundária diz "≈ R$ X em valores nominais de {ano}" (Should do escopo: nominal × hoje lado a lado).
**Entradas:** Valor inicial · Aporte mensal · Taxa de juros [Anual|Mensal] · Prazo [Anos|Meses]. Cabeçalho do card: "Seus dados" + "Restaurar exemplo". Abaixo do título do card, em Footnote: "Compartilhados entre as seções."
**Gráfico:** área empilhada "Evolução do patrimônio": Total investido (baixo, azul) + Juros acumulados (cima, verde). Detalhes na seção 6.
**Notas:** "Valores brutos, antes de impostos e taxas." no rodapé do card do gráfico. Com inflação, também: "Aportes reajustados pela inflação todo ano."
**Tabela:** anual (4.11).

Mobile (375):
```
┌───────────────────────────────────┐
│ [▦] Interest Calc          PT|EN │ ← vidro
├───────────────────────────────────┤
│ Calculadora                       │ ← Large Title
│ Quanto terei em N anos?           │
│ ┌───────────────────────────────┐ │
│ │ (◯) Mostrar em valores de hoje│ │ ← faixa global
│ └───────────────────────────────┘ │
│ ┌ Seus dados    Restaurar exemplo┐│
│ │ Valor inicial                  ││
│ │ [R$ 10.000,00               ]  ││
│ │ Aporte mensal                  ││
│ │ [R$ 1.000,00                ]  ││
│ │ Taxa de juros  [Anual|Mensal]  ││
│ │ [10                       % ]  ││
│ │ ≈ 0,80% ao mês                 ││
│ │ Prazo          [Anos|Meses]    ││
│ │ [10                    anos ]  ││
│ └────────────────────────────────┘│
│ ╭ Valor final em 10 anos ───────╮ │ ← herói (gradiente)
│ │ R$ 225.801,28                 │ │
│ │ Investiu R$ 130 mil, ganhou...│ │
│ ╰───────────────────────────────╯ │
│ ┌● Total investido┐┌● Juros     ┐ │ ← 2 col. a partir de 360px de conteúdo; senão empilha
│ │ R$ 130.000,00   ││ R$ 95.801,28│ │
│ └─────────────────┘└────────────┘ │
│ ┌ Evolução do patrimônio ────────┐│
│ │ ■ Investido ■ Juros            ││
│ │  R$ 200 mil ┤        ▄▄██      ││
│ │  R$ 100 mil ┤   ▄▄████████     ││ ← 240px
│ │            0  2  4  6  8  10   ││
│ │ (i) Valores brutos, antes...   ││
│ └────────────────────────────────┘│
│ ┌ Tabela anual          ⌄ Mostrar┐│
│ └────────────────────────────────┘│
│ rodapé: aviso · LinkedIn · GitHub │
├───────────────────────────────────┤
│ [▦]Calc  [◎]Meta [$]Renda [⇄]Comp │ ← tab bar de vidro
└───────────────────────────────────┘
```

Desktop (≥ 1024):
```
┌──────────────────────────────────────────────────────────────────────────────┐
│ [▦] Interest Calc     [ Calculadora | Meta | Renda passiva | Comparar ]  PT|EN│
├──────────────────────────────────────────────────────────────────────────────┤
│ Calculadora                                                                  │
│ Quanto terei em N anos?                                                      │
│ ┌ (●) Mostrar em valores de hoje   Inflação [4,5] % a.a.   Taxa real ≈ 5,26% ┐│
├───────────────────────────┬──────────────────────────────────────────────────┤
│ ┌ Seus dados  Restaurar ┐ │ ╭ Valor final em 10 anos   [Valores de hoje] ──╮ │
│ │ Valor inicial         │ │ │ R$ 173.155,33                                │ │
│ │ [R$ 10.000,00       ] │ │ │ ≈ R$ 268.900 em valores nominais de 2036     │ │
│ │ Aporte mensal         │ │ ╰──────────────────────────────────────────────╯ │
│ │ [R$ 1.000,00        ] │ │ ┌● Total investido ──────┐┌● Total em juros ──┐ │
│ │ Taxa  [Anual|Mensal]  │ │ │ R$ 130.000,00          ││ R$ 43.155,33      │ │
│ │ [10              %  ] │ │ └────────────────────────┘└───────────────────┘ │
│ │ ≈ 0,80% ao mês        │ │ ┌ Evolução do patrimônio [Valores de hoje] ───┐ │
│ │ Prazo [Anos|Meses]    │ │ │ ■ Investido ■ Juros                         │ │
│ │ [10            anos ] │ │ │ (área empilhada, 320px)                     │ │
│ └───────────────────────┘ │ │ (i) Valores brutos... Aportes reajustados...│ │
│   (coluna sticky, 4/12)   │ └─────────────────────────────────────────────┘ │
│                           │ ┌ Tabela anual (aberta) ──────────────────────┐ │
│                           │ │ Ano │ Aportes │ Juros │ Investido │ ... │ Pat.│ │
│                           │ └─────────────────────────────────────────────┘ │
├───────────────────────────┴──────────────────────────────────────────────────┤
│                     rodapé: aviso · LinkedIn · GitHub                        │
└──────────────────────────────────────────────────────────────────────────────┘
```
(O "≈ R$ 268.900" do wireframe é ilustrativo; o número real vem do motor.)

### 5.2 Meta de patrimônio

**Pergunta:** "Quando chego lá? Quanto preciso aportar?"
Logo abaixo da faixa global, um **segmented (tablist)** de largura total no mobile e 360px no desktop: **"Quando atinjo?" | "Quanto aportar?"**.

**Modo A — Quando atinjo?**
- Entradas: Meta (R$, campo com destaque: o primeiro do card) · Valor inicial · Aporte mensal · Taxa.
- **Herói:** "**22 anos e 3 meses**" (o tempo é o herói, não o dinheiro). Rótulo: "Para chegar a R$ 1.000.000". Linha secundária: "≈ mar. de 2049 · mês 267".
- Métricas: Patrimônio no mês 267 · Total investido até lá · Juros até lá.
- **Marcos** (Should), num card de lista: R$ 100 mil · 250 mil · 500 mil · 1 mi (somente os ≤ meta, e a meta sempre por último). Cada linha mostra o valor à esquerda e o tempo + mês/ano à direita (tabular). Marcos já superados pelo valor inicial aparecem com `CircleCheck` e "já atingido".
- Gráfico: área empilhada (como na Calculadora) do mês 0 até `min(1200, ceil((mês atingido × 1,15) / 12) × 12)` meses. Inclui uma **linha horizontal tracejada laranja** da meta com rótulo "Meta R$ 1 mi" à direita e um **marcador** (círculo de 6px `--color-chart-marker` com anel na cor da surface) no ponto de cruzamento, mais uma linha vertical pontilhada até o eixo X e um rótulo "22a 3m".
- Estados: meta ≤ valor inicial → card **"Meta já atingida"** no lugar do herói (o herói vira "Agora"). Não atingida → herói "Mais de 100 anos" + card de aviso com "Em 100 anos você teria R$ X" + ação "Calcular quanto aportar" (troca para o modo B mantendo a meta).
- Com a chave ligada: rótulo "Para chegar a R$ 1.000.000 **em valores de hoje**" (CA2.6) + selo.

**Modo B — Quanto aportar?**
- Entradas: Meta · Prazo [Anos|Meses] (padrão 20 anos) · Valor inicial · Taxa. **O aporte mensal some das entradas** (agora ele é a resposta). Um Footnote explica: "O aporte é calculado; seu aporte da Calculadora não é alterado."
- **Herói:** "**R$ 1.298,59 /mês**" (o sufixo "/mês" em Title2, branco 72%). Rótulo: "Para chegar a R$ 1.000.000 em 20 anos". Com inflação: "Em valores de hoje, reajustado pela inflação todo ano."
- Métricas: Total investido · Juros.
- Gráfico: o mesmo da A, com a linha da meta, terminando no prazo.
- Estado: aporte ≤ 0 → herói "R$ 0,00/mês" + card de sucesso "Seu valor inicial já alcança a meta nesse prazo" (CA2.4).

Mobile:
```
│ Meta de patrimônio                │
│ Quando chego lá?                  │
│ [faixa global]                    │
│ [ Quando atinjo? | Quanto aportar?]│
│ ┌ Sua meta ──────────────────────┐│
│ │ Meta  [R$ 1.000.000,00       ] ││
│ │ Valor inicial [R$ 10.000,00  ] ││
│ │ Aporte mensal [R$ 1.000,00   ] ││
│ │ Taxa [Anual|Mensal] [10    %]  ││
│ └────────────────────────────────┘│
│ ╭ Para chegar a R$ 1.000.000 ───╮ │
│ │ 22 anos e 3 meses             │ │
│ │ ≈ mar. de 2049 · mês 267      │ │
│ ╰───────────────────────────────╯ │
│ [Patrimônio no mês][Investido][Juros] (empilha em 1 col.)
│ ┌ Evolução até a meta ───────────┐│
│ │ - - - - - - - - - -●- Meta 1 mi││
│ │          ▄▄▄███████:           ││
│ │    ▄▄████████████████:         ││
│ │ 0    5   10   15   20 ↑22a3m   ││
│ └────────────────────────────────┘│
│ ┌ Marcos ────────────────────────┐│
│ │ R$ 100 mil        5a 10m · 2032││
│ │ R$ 250 mil       11a  4m · 2038││
│ │ R$ 500 mil       16a  2m · 2043││
│ │ R$ 1 mi          22a  3m · 2049││
│ └────────────────────────────────┘│
```
(Os tempos dos marcos são ilustrativos.)

Desktop: mesma grade da Calculadora. Coluna esquerda: segmented + card "Sua meta". Coluna direita: herói → métricas (3 lado a lado) → gráfico → marcos e notas.

### 5.3 Renda passiva

**Pergunta:** "Quando vivo de renda?"
- Entradas (card "Sua renda"): Renda mensal desejada · Taxa de retirada (slider + campo, 4.4) · Prazo (para "renda ao fim do prazo") · Valor inicial · Aporte · Taxa.
  - Abaixo do slider: botão de texto "Usar minha taxa real (5,26%)". Ele fica desabilitado com a ajuda "Sua taxa real está abaixo de 1%" quando a taxa real é < 1% (o mínimo do campo).
- **Herói:** "**33 anos**" · rótulo "Até ter R$ 10.000/mês de renda" · secundária "≈ dez. de 2059 · patrimônio de R$ 3.000.000".
- Métricas: **Patrimônio necessário** (R$ 3.000.000) · **Renda em {prazo}** ("Em 10 anos, seu patrimônio gera R$ X/mês", H3.2).
- Gráfico: **área simples** "Renda passiva mensal possível" (verde = rendimento), com linha horizontal tracejada laranja "Renda desejada R$ 10 mil" e marcador no cruzamento (como na Meta). Eixo Y em R$/mês.
- **Nota de premissa obrigatória** (CA3.6), sempre visível abaixo do slider: "Renda = patrimônio × taxa de retirada ÷ 12. A 'regra dos 4%' vem de estudos dos EUA; para aposentadoria precoce, 3–3,5% é mais prudente. Usar sua taxa real equivale a viver só dos rendimentos."
- Chave desligada → card **"Valores nominais"** acima do gráfico: "A renda futura terá menor poder de compra." com ação "Mostrar em valores de hoje" (liga a chave global).
- Inalcançável em 100 anos → card de aviso (CA3.5) com "Em 100 anos a renda seria R$ X/mês".

Mobile:
```
│ Renda passiva                     │
│ Quando vivo de renda?             │
│ [faixa global]                    │
│ ┌ Sua renda ─────────────────────┐│
│ │ Renda desejada [R$ 10.000,00/mês]│
│ │ Taxa de retirada        [4,00 %]││
│ │ ●━━━━━━━━○───────────────────  ││
│ │ 3%   4%      6%                ││
│ │ Usar minha taxa real (5,26%)   ││
│ │ (i) Renda = patrimônio × taxa..││
│ │ Prazo [Anos|Meses] [10   anos] ││
│ │ Valor inicial · Aporte · Taxa  ││
│ └────────────────────────────────┘│
│ ┌▌(i) Valores nominais ──────────┐│ ← só com a chave desligada
│ │▌ A renda futura terá menor ... ││
│ │▌ Mostrar em valores de hoje    ││
│ └────────────────────────────────┘│
│ ╭ Até ter R$ 10.000/mês ────────╮ │
│ │ 33 anos                       │ │
│ │ ≈ dez. de 2059 · R$ 3.000.000 │ │
│ ╰───────────────────────────────╯ │
│ [Patrimônio necessário][Renda em 10 anos]
│ ┌ Renda passiva mensal possível ─┐│
│ │ - - - - - - - - - - ●- desejada││
│ │                ▄▄██:           ││
│ │      ▄▄▄▄██████████:           ││
│ └────────────────────────────────┘│
```
Desktop: mesma grade; o card de aviso nominal vai no topo da coluna de resultados.

### 5.4 Comparar cenários

**Pergunta:** "Qual a diferença entre A e B?"
- **Prazo comum** (campo + [Anos|Meses]) em card próprio logo abaixo da faixa global. Prazo e inflação valem para todos os cenários.
- **Cards de cenário** (2, até 3). Cada card tem:
  - cabeçalho: amostra de linha (cor + tracejado da série) + **nome editável** (campo de texto inline, Headline, padrão "Cenário A") + menu com "Duplicar" e "Remover";
  - campos: Valor inicial · Aporte mensal · Taxa [Anual|Mensal];
  - borda superior de 3px na cor da série (mais uma pista além da amostra).
  - "Remover" fica desabilitado com 2 cenários (tooltip/ajuda: "Mínimo de 2 cenários"). "+ Adicionar cenário" (preenchido) fica abaixo/ao lado dos cards e desabilitado com 3 ("Máximo de 3 cenários").
  - O cenário A nasce das entradas compartilhadas e o B nasce como cópia do A com taxa +2 p.p. (sugestão, para o gráfico já mostrar diferença; confirmar com o analista).
- **Herói:** a **diferença**: "**+ R$ 27.187,24**" · rótulo "Cenário B termina com mais que o A em 10 anos" · secundária "+12,0%". Com 3 cenários, o herói compara o melhor com o A. Se B < A, o herói mostra "− R$ X", sem cor vermelha (não é erro), e o rótulo diz "a menos".
- Gráfico: **linhas** de patrimônio por cenário (seção 6), com rótulo do nome no fim de cada linha.
- Tabela de comparação **transposta** (métricas nas linhas, cenários nas colunas, cabeçalho de coluna com a amostra da série): Valor final · Total investido · Juros · Diferença vs. A (R$) · Diferença vs. A (%). A coluna A mostra "—" na diferença. Diferenças com sinal explícito (+/−).

Mobile:
```
│ Comparar cenários                 │
│ [faixa global]                    │
│ ┌ Prazo comum [Anos|Meses] [10] ┐ │
│ ┌━━━━ (azul) ────────────────────┐│
│ │ ── Cenário A            [⋯]    ││
│ │ Valor inicial [R$ 10.000,00 ]  ││
│ │ Aporte        [R$ 1.000,00  ]  ││
│ │ Taxa [Anual|Mensal] [10   % ]  ││
│ └────────────────────────────────┘│
│ ┌━━━━ (laranja) ─────────────────┐│
│ │ - - Cenário B           [⋯]    ││
│ │ ...                            ││
│ └────────────────────────────────┘│
│ [ + Adicionar cenário ]           │
│ ╭ B termina com mais que A ─────╮ │
│ │ + R$ 27.187,24   (+12,0%)     │ │
│ ╰───────────────────────────────╯ │
│ ┌ Patrimônio por cenário ────────┐│
│ │ ── A  - - B                    ││
│ │              - - - - B         ││
│ │        ───────────── A         ││
│ └────────────────────────────────┘│
│ ┌ Resumo        │  A   │   B    ┐│
│ │ Valor final   │225,8k│ 253,0k  ││  ← Footnote; rolagem horizontal se não couber
│ │ Dif. vs A     │  —   │+27.187  ││
│ └────────────────────────────────┘│
```
(No mobile, a tabela usa valores completos e rola na horizontal, com a 1ª coluna fixa. O "225,8k" acima é só abreviação de wireframe.)

Desktop:
```
│ Comparar cenários                                                            │
│ [faixa global]                              [ Prazo comum: 10 anos ]         │
│ ┌━ Cenário A ━━━━━━━━━━┐ ┌━ Cenário B ━━━━━━━━━━┐ ┌ + Adicionar cenário ┐   │
│ │ campos               │ │ campos               │ │   (tracejado, vazio)│   │
│ └──────────────────────┘ └──────────────────────┘ └─────────────────────┘   │
│ ╭ B termina com mais que A ──────────────╮ ┌ Resumo (tabela transposta) ──┐ │
│ │ + R$ 27.187,24  (+12,0%)               │ │                              │ │
│ ╰────────────────────────────────────────╯ └──────────────────────────────┘ │
│ ┌ Patrimônio por cenário (largura total, 360px) ─────────────────────────┐  │
│ └────────────────────────────────────────────────────────────────────────┘  │
```
Com 3 cenários, o terceiro card substitui o card "+ Adicionar". Herói e resumo ficam em 5/12 + 7/12.

---

## 6. Gráficos (Recharts, MIT)

### 6.1 Regras gerais

| Item | Especificação |
|---|---|
| Container | `<ResponsiveContainer width="100%" height={240 | 320}>`, com 240 abaixo de 768px e 320 acima (Comparar: 280/360). Margens `{ top: 8, right: 16, bottom: 0, left: 0 }` (Comparar: `right: 72` para os rótulos de fim de linha). |
| Amostragem | ≤ 36 meses: 1 ponto por mês. > 36 meses: 1 ponto por ano (mês 0, 12, 24, …) **mais o último mês** e, na Meta/Renda, o **mês exato de cruzamento**. A tabela e o tooltip usam o motor, não o gráfico, como fonte. |
| Grid | `<CartesianGrid vertical={false} stroke="var(--color-chart-grid)" strokeDasharray="0" />`: só linhas horizontais, 1px. |
| Eixo X | `tickLine={false}`, `axisLine={{ stroke: 'var(--color-chart-grid)' }}`, Caption, `fill: var(--color-chart-axis)`. Ticks em anos: até 10 anos, todo ano; até 30, a cada 5; acima disso, a cada 10. Rótulo da unidade ("anos"/"years", ou "meses"/"months" quando ≤ 36 meses) como último tick ou `<Label position="insideBottomRight">`. |
| Eixo Y | `axisLine={false} tickLine={false} width={64} tickCount={5}`, Caption tabular, formatação **compacta** (6.3). Domínio `[0, 'auto']`; com linha de meta, garantir `max ≥ meta × 1,08` para a linha não colar no topo. |
| Cursor | Linha vertical 1px `var(--color-text-tertiary)`. |
| Tooltip | `content` próprio: fundo `--color-surface-elevated`, raio 12, `--shadow-elevated`, padding 12, Footnote. Cabeçalho: "Ano 10 · dez. de 2036" (+ selo se ligado). Linhas: amostra (cor + tracejado) · nome · valor alinhado à direita, tabular. Área empilhada: Investido, Juros, separador e **Total** em 600. `allowEscapeViewBox={{ x: false, y: true }}`. |
| Animação | `isAnimationActive` só na montagem (400ms, `ease-out`); `false` com `prefers-reduced-motion`. |
| Acessibilidade | `accessibilityLayer` ligado (navegação por setas). Wrapper com `role="img"` e `aria-label` de resumo (ex.: "Gráfico: patrimônio cresce de R$ 10.000 para R$ 225.801,28 em 10 anos"). Os dados completos estão na tabela. |
| Cores | Sempre via `var(--color-chart-*)`, de modo que o tema troca sem re-render de lógica. Se o Recharts não aceitar `var()` em algum atributo, ler o valor com `getComputedStyle` e reagir a `matchMedia('(prefers-color-scheme: dark)')`. |

### 6.2 Tipos por tela

| Tela | Tipo | Séries (ordem de empilhamento) | Estilo |
|---|---|---|---|
| Calculadora | `AreaChart` empilhado (`stackId="1"`, `type="monotone"`) | 1. Total investido `--color-chart-invested` · 2. Juros acumulados `--color-chart-interest` | Traço 2px na cor da série. Preenchimento sólido: investido `fillOpacity 0.28`, juros `0.40` (escuro: 0.30 / 0.35). A diferença de opacidade dá uma pista de luminosidade além do matiz. |
| Meta (A e B) | Igual à Calculadora + `ReferenceLine y={meta}` + `ReferenceDot`/`ReferenceLine x={mês}` | + Meta | Meta: `stroke var(--color-chart-target)`, 1,5px, `strokeDasharray="6 4"`, rótulo "Meta R$ 1 mi" (Caption 600, à direita, acima da linha). Marcador: círculo r=6, `fill var(--color-chart-marker)`, `stroke var(--color-surface)` 2px; vertical pontilhada `"2 3"` `--color-text-tertiary`. |
| Renda passiva | `AreaChart` simples | Renda mensal possível `--color-chart-interest` | Traço 2px, preenchimento 0.24. Linha de renda desejada e marcador como na Meta. |
| Comparar | `LineChart` | A, B, (C) | A: `--color-chart-scenario-a` **contínua** 2.5px · B: `--color-chart-scenario-b` **tracejada** `"8 4"` 2.5px · C: `--color-chart-scenario-c` **pontilhada** `"2 4"` 2.5px, `strokeLinecap="round"`. `dot={false}`, `activeDot r=5`. Rótulo com o nome do cenário no último ponto (`<LabelList>` só no último índice, Caption 600 na cor da série). |

**Por que área empilhada e não barras** (a v1 usa barras): o patrimônio é contínuo no tempo, a área mostra a "virada" em que os juros passam o investido (a mensagem central dos juros compostos), e 100 anos em barras ficam ilegíveis no celular. Barras anuais ficam como alternativa **[cliente]** (seção 11, D5).

### 6.3 Formatação compacta (eixos e rótulos)

```ts
new Intl.NumberFormat(locale, {
  style: 'currency', currency,            // pt-BR/BRL ou en-US/USD
  notation: 'compact', compactDisplay: 'short',
  maximumFractionDigits: 1,
}).format(v);
// pt-BR → "R$ 1,2 mi", "R$ 250 mil"   ·   en-US → "$1.2M", "$250K"
```
Tooltip, cards e tabela usam o formato completo com 2 casas. Eixo X de datas: `Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' })` → "mar. de 2049" / "Mar 2049".

### 6.4 Daltonismo

- O trio azul / laranja / verde-azulado segue o conjunto Okabe-Ito e se distingue em protanopia, deuteranopia e tritanopia. Além da cor, há **três reforços**: tracejado distinto por cenário, rótulo direto no fim da linha e luminosidade diferente entre as áreas (opacidades 0.28/0.40).
- Na área empilhada, a posição (investido embaixo, juros em cima) é fixa e explicada na legenda.
- Validar no protótipo com um simulador livre (ex.: o emulador de deficiência de visão de cor do Chrome DevTools) nos dois temas (CA4.4).

---

## 7. Acessibilidade (checklist para o front-end)

1. **Contraste:** usar somente os pares da seção 2.3. Texto terciário não carrega informação.
2. **Foco visível** em tudo que é interativo (4.12). A ordem de tabulação segue o DOM (3.5).
3. **Rótulos:** todo campo tem `<label for>` visível. A moeda e a unidade entram no nome acessível (ex.: `aria-label` não é necessário se o rótulo for "Valor inicial (R$)" visualmente oculto no trecho "(R$)"). Erros usam `aria-invalid` + `aria-describedby`.
4. **Segmented control:** semântica conforme o uso (4.2), com navegação por setas e tabindex itinerante.
5. **Chave:** `role="switch"` + `aria-checked`. Ligar a chave anuncia o novo resultado pelo `aria-live` do herói.
6. **Alvos de toque ≥ 44×44px** em `pointer: coarse` (tab bar, segmented, botões de texto, links do rodapé, menu ⋯ do cenário). No desktop, mínimo de 32px (acima dos 24px da WCAG 2.5.8).
7. **Anúncios:** só o herói tem `aria-live="polite"`, e ele dispara após o debounce, sem anunciar a cada tecla. Cards de estado usam `role="status"`. O resumo de erro usa `role="alert"` uma única vez.
8. **Gráficos:** `role="img"` + `aria-label` resumido + `accessibilityLayer`. A tabela é a alternativa de dados.
9. **Tabela:** `<caption>`, `scope` nos `<th>` e o disclosure com `aria-expanded`/`aria-controls`.
10. **Idioma:** `<html lang="pt-BR|en">`. Nomes acessíveis também traduzidos.
11. **Navegação:** `<nav aria-label>` com `aria-current="page"`. Na tab bar, cada item é um link com ícone `aria-hidden` + rótulo visível. Incluir um link "Pular para o conteúdo" (visível só no foco).
12. **Zoom de 200% e reflow a 320px:** nada corta. Números longos usam `--text-title1` (2.4) e a tabela rola dentro do próprio card.
13. **Preferências do sistema:** `prefers-color-scheme`, `prefers-reduced-motion`, `prefers-reduced-transparency`, `prefers-contrast: more` e `forced-colors: active` (no modo de alto contraste do Windows, bordas de campo/card viram `CanvasText` e o thumb do segmented ganha `outline: 1px solid Highlight`).
14. **Lighthouse ≥ 90 em acessibilidade** (meta do escopo).

---

## 8. Estados por tela (resumo)

| Estado | Calculadora | Meta A | Meta B | Renda | Comparar |
|---|---|---|---|---|---|
| Carregando (só o gráfico) | skeleton | skeleton | skeleton | skeleton | skeleton |
| Campo inválido | herói vazio + resumo de erro; gráfico e tabela somem (o card fica com "Sem dados para exibir") | idem | idem | idem | idem (só o cenário afetado mostra erro; os outros continuam no gráfico) |
| Taxa 0% | normal (juros R$ 0,00) | normal | normal | normal | normal |
| Real negativo | card de aviso acima do herói | idem | idem | idem | idem |
| Já atingida | — | herói "Agora" + sucesso | herói R$ 0,00 + sucesso | herói "Agora" + sucesso | — |
| Não atingida em 100 anos | — | herói "Mais de 100 anos" + aviso + ação | — | idem + aviso | — |
| Nominal sem inflação | — | — | — | card info + ação | — |

---

## 9. Microcopy (PT / EN)

| Chave | PT | EN |
|---|---|---|
| app.name | Interest Calc | Interest Calc |
| nav.calculator / title | Calculadora / Calculadora | Calculator / Calculator |
| nav.goal / title | Meta / Meta de patrimônio | Goal / Wealth goal |
| nav.income / title | Renda / Renda passiva | Income / Passive income |
| nav.compare / title | Comparar / Comparar cenários | Compare / Compare scenarios |
| calculator.question | Quanto terei em {n} anos? | How much will I have in {n} years? |
| goal.question | Quando chego lá? Quanto preciso aportar? | When will I get there? How much should I invest? |
| income.question | Quando vivo de renda? | When can I live off my investments? |
| compare.question | Qual a diferença entre os cenários? | How do the scenarios compare? |
| inputs.title | Seus dados | Your numbers |
| inputs.shared | Compartilhados entre as seções. | Shared across sections. |
| inputs.reset | Restaurar exemplo | Reset example |
| field.initial | Valor inicial | Initial amount |
| field.monthly | Aporte mensal | Monthly contribution |
| field.rate | Taxa de juros | Interest rate |
| field.rate.yearly / monthly | Anual / Mensal | Yearly / Monthly |
| field.rate.equiv | ≈ {x}% ao mês / ≈ {x}% ao ano | ≈ {x}% per month / ≈ {x}% per year |
| field.period | Prazo | Time period |
| field.period.years / months | Anos / Meses | Years / Months |
| field.goal | Meta | Target amount |
| field.desiredIncome | Renda mensal desejada | Desired monthly income |
| field.withdrawal | Taxa de retirada anual | Annual withdrawal rate |
| field.useRealRate | Usar minha taxa real ({x}%) | Use my real rate ({x}%) |
| field.commonPeriod | Prazo comum | Shared time period |
| global.todayToggle | Mostrar em valores de hoje | Show in today's money |
| global.inflation | Inflação | Inflation |
| global.perYear | % a.a. | % / yr |
| global.realRate | Taxa real ≈ {x}% a.a. | Real rate ≈ {x}% / yr |
| global.premise | Aportes reajustados pela inflação todo ano. Tudo em dinheiro de hoje. | Contributions rise with inflation every year. Everything in today's money. |
| global.info | Desconta a inflação para mostrar o poder de compra real. Vale para todas as seções. | Removes inflation to show real purchasing power. Applies to every section. |
| badge.today | Valores de hoje | Today's money |
| hero.finalValue | Valor final em {n} anos | Final balance in {n} years |
| hero.finalSub | Você investiu {inv} e ganhou {int} em juros. | You invested {inv} and earned {int} in interest. |
| hero.nominalEquiv | ≈ {v} em valores nominais de {ano} | ≈ {v} in {year} nominal dollars* |
| metric.invested | Total investido | Total invested |
| metric.interest | Total em juros | Total interest |
| goal.mode.when / how | Quando atinjo? / Quanto aportar? | When will I reach it? / How much to invest? |
| goal.heroLabel | Para chegar a {meta} | To reach {target} |
| goal.heroLabelToday | Para chegar a {meta} em valores de hoje | To reach {target} in today's money |
| goal.heroLabelB | Para chegar a {meta} em {n} anos | To reach {target} in {n} years |
| goal.estimate | ≈ {mês/ano} · mês {n} | ≈ {month year} · month {n} |
| goal.perMonth | /mês | /month |
| goal.adjusted | Em valores de hoje, reajustado pela inflação todo ano. | In today's money, adjusted for inflation every year. |
| goal.contribCalculated | O aporte é calculado; seu aporte da Calculadora não é alterado. | The contribution is calculated; your Calculator contribution stays the same. |
| goal.milestones | Marcos | Milestones |
| goal.milestoneReached | já atingido | already reached |
| income.heroLabel | Até ter {renda}/mês de renda | Until you have {income}/month |
| income.needed | Patrimônio necessário | Wealth needed |
| income.atPeriod | Renda em {n} anos | Income in {n} years |
| income.premise | Renda = patrimônio × taxa de retirada ÷ 12. A "regra dos 4%" vem de estudos dos EUA; para aposentadoria precoce, 3–3,5% é mais prudente. Usar sua taxa real equivale a viver só dos rendimentos. | Income = wealth × withdrawal rate ÷ 12. The "4% rule" comes from US studies; for early retirement, 3–3.5% is more conservative. Using your real rate means living off returns only. |
| compare.scenario | Cenário {A} | Scenario {A} |
| compare.add / duplicate / remove | Adicionar cenário / Duplicar / Remover | Add scenario / Duplicate / Remove |
| compare.min / max | Mínimo de 2 cenários / Máximo de 3 cenários | At least 2 scenarios / Up to 3 scenarios |
| compare.heroMore / Less | {B} termina com mais que {A} em {n} anos / … com menos que … | {B} ends with more than {A} in {n} years / … less than … |
| compare.diff | Diferença vs. {A} | Difference vs. {A} |
| chart.evolution | Evolução do patrimônio | Wealth over time |
| chart.toGoal | Evolução até a meta | Path to your goal |
| chart.income | Renda passiva mensal possível | Possible monthly passive income |
| chart.byScenario | Patrimônio por cenário | Wealth by scenario |
| chart.goalLine / incomeLine | Meta {v} / Renda desejada {v} | Target {v} / Desired income {v} |
| chart.years / months | anos / meses | years / months |
| chart.tooltipHeader | Ano {n} · {mês/ano} | Year {n} · {month year} |
| table.title | Tabela anual | Yearly table |
| table.show / hide | Mostrar tabela ({n} anos) / Ocultar tabela | Show table ({n} years) / Hide table |
| table.cols | Ano · Aportes no ano · Juros no ano · Total investido · Juros acumulados · Patrimônio | Year · Contributions · Interest · Total invested · Total interest · Balance |
| table.showAll | Mostrar todos os {n} anos | Show all {n} years |
| note.gross | Valores brutos, antes de impostos e taxas. | Gross values, before taxes and fees. |
| state.reached.title | Meta já atingida | Goal already reached |
| state.reached.body | Seu valor inicial já é maior que a meta. | Your initial amount already exceeds the target. |
| state.zeroContrib.body | Seu valor inicial já alcança a meta nesse prazo. | Your initial amount reaches the target within this period. |
| state.notReached.title | Meta não atingida em 100 anos | Goal not reached within 100 years |
| state.notReached.body | Em 100 anos você teria {v}. | In 100 years you would have {v}. |
| state.notReached.action | Calcular quanto aportar | Calculate how much to invest |
| state.negativeReal.title | Rendimento real negativo | Negative real return |
| state.negativeReal.body | A inflação está acima da taxa de juros: seu dinheiro perde poder de compra. | Inflation is above your interest rate: your money loses purchasing power. |
| state.nominal.title | Valores nominais | Nominal values |
| state.nominal.body | A renda futura terá menor poder de compra. | Future income will buy less than today. |
| state.nominal.action | Mostrar em valores de hoje | Show in today's money |
| state.invalid | Corrija {n} campo(s) para ver o resultado. | Fix {n} field(s) to see the result. |
| state.empty | Ajuste os campos destacados para ver o resultado. | Adjust the highlighted fields to see the result. |
| hero.moreThan100 | Mais de 100 anos | Over 100 years |
| hero.now | Agora | Now |
| error.range | Informe um valor entre {min} e {max}. | Enter a value between {min} and {max}. |
| error.required | Campo obrigatório. | Required. |
| error.invalidNumber | Número inválido. Exemplo: {exemplo}. | Invalid number. Example: {example}. |
| footer.disclaimer | Simulação educativa, não é recomendação de investimento. Valores brutos, antes de impostos e taxas. Rentabilidade passada não garante resultados futuros. | Educational simulation, not investment advice. Gross values, before taxes and fees. Past performance does not guarantee future results. |
| footer.linkedin / github | LinkedIn / Código no GitHub | LinkedIn / Source on GitHub |
| a11y.skip | Pular para o conteúdo | Skip to content |
| a11y.language | Idioma | Language |

\* Em EN, usar "money" no lugar de "dollars" se a moeda for parametrizada no futuro.

Duração (via `Intl.PluralRules`): PT "1 ano", "22 anos e 3 meses", "3 meses", "33 anos" (omitir a parte zerada) · EN "1 year", "22 years and 3 months", "3 months", "33 years". Formato curto (rótulos de gráfico e marcos): "22a 3m" / "22y 3m".

---

## 10. Entrega para o front-end (resumo de implementação)

- Tokens: copiar a seção 2.2 para `globals.css` e mapear no Tailwind (`bg-surface`, `text-secondary`, `text-accent`, `border-field`…). Remover as classes da v1 (`bg-main-purple` em fundos inteiros, `bg-green-500` no botão).
- Logo: manter o desenho do ícone 2×2 (+ − × ÷) como SVG inline, com 28px, raio 7 e `--gradient-hero` no fundo e glifos brancos. "Interest Calc" em Headline (sem caixa alta).
- Componentes a criar: `NavBar`, `TabBar`, `LanguageSwitch`, `TodayValuesStrip`, `NumberField`, `SegmentedControl` (3 modos semânticos), `Switch`, `Slider`, `Button`, `HeroCard`, `MetricCard`, `Badge`, `PremiseNote`, `StateCard`, `ChartCard` + `ChartLegend` + `ChartTooltip`, `YearlyTable`, `ScenarioCard`, `Footer`, `Skeleton`.
- Dados que as telas exigem do motor (além do que o escopo já lista): **mês exato de cruzamento** (Meta/Renda) para o marcador; **valor nominal equivalente** ao final quando a chave estiver ligada (`real × (1+π_a)^(anos)`, para a linha "≈ R$ X em valores nominais"); **tempos dos marcos** (Meta); **taxa real** (faixa global e atalho da Renda); **renda mensal possível por ponto** (Renda); **diferença absoluta e % vs. A** (Comparar).

---

## 11. Decisões estéticas em aberto **[cliente]**

| # | Decisão | Opções | Recomendação |
|---|---|---|---|
| D1 | **Intensidade do roxo de destaque (tema claro)** | **A)** `#6B21A8`: ameixa, mais sóbrio, 8,72:1 · **B)** `#7E22CE` (purple-700): mais vivo, 6,98:1 | **A**, por ser mais próximo do pedido "mais sóbria". Trocar é mudar `--color-accent` e `--color-accent-fill`. |
| D2 | **Fundo do tema escuro** | **A)** Grafite-ameixa (`#0E0A1A` / `#1A1430`), derivado do `main-purple` e com a identidade roxa da v1 · **B)** Neutro estilo Apple (`#000000` / `#1C1C1E`), com o roxo só nos destaques | **A**. Preserva a marca que o cliente gosta sem pesar. B é mais "iOS puro". |
| D3 | **Navegação no desktop** | **A)** Segmented control na barra superior (tab bar no mobile) · **B)** Sidebar à esquerda (estilo macOS/iPadOS) | **A**. São só 4 seções, a sidebar roubaria ~240px do gráfico, e o padrão fica igual ao mobile. |
| D4 | **Fonte** | **A)** Pilha do sistema (SF no Apple, Segoe no Windows, Roboto no Android) · **B)** Inter (OFL) auto-hospedada | **A**. Dá a sensação nativa da HIG, tem zero download e é livre. B só se o cliente quiser a mesma aparência em todos os sistemas. |
| D5 | **Gráfico da Calculadora** | **A)** Área empilhada contínua · **B)** Barras empilhadas por ano (como na v1) | **A**, pelos motivos da seção 6.2. B é uma troca simples no Recharts, se o cliente preferir. |
