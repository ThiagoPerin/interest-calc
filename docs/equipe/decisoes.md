# Registro de decisões

| Data | Etapa | Decisão | Quem decidiu | Motivo |
|---|---|---|---|---|
| 2026-12-16 | Kickoff | Trabalho na branch `feat/repaginada-v2` | Cliente | Manter `main` intacta |
| 2026-12-16 | Kickoff | App bilíngue (PT/EN) | Cliente | Escolha do cliente |
| 2026-12-16 | Kickoff | Migrar CRA → Next.js | Cliente ("next talvez?") | CRA descontinuado; Next combina com a Vercel |
| 2026-12-16 | Kickoff | Tema claro/escuro automático, roxo como destaque | Cliente | Visual mais sóbrio, estilo Apple |
| 2026-12-16 | Kickoff | v2 inclui: meta de patrimônio, renda passiva, inflação/valor real, comparar cenários | Cliente | Pedido de mais dashboards |
| 2026-12-16 | Kickoff | Sem DBA/back-end no fluxo | PM | App 100% client-side |
| 2026-12-16 | Escopo | Motor de cálculo único mês a mês (fórmula fechada só como oráculo de teste); aporte no fim do mês; taxa equivalente | Analista (técnica) | Um motor atende todas as seções e trata taxa 0/negativa sem casos especiais |
| 2026-12-16 | Escopo | Renda passiva via taxa de retirada anual configurável (padrão 4%, s/12 ao mês) | Analista (técnica) | Um parâmetro cobre "regra dos 4%" e "viver de rendimentos" |
| 2026-12-16 | Escopo | Taxa mín. 0%; máx. 100% a.a. / 6% a.m.; aporte opcional | Analista (técnica) | Corrige NaN com i=0 e limite irreal de 10.000% a.a. |
| 2026-12-16 | Escopo | (Pendente cliente) Inflação transversal, moeda atrelada ao idioma, aportes reajustados, IR fora, 2 cenários no MVP | Analista (recomendação) | Ver P1–P5 em 01-escopo.md |
| 2026-12-16 | Escopo | Restrição: somente ferramentas/bibliotecas gratuitas e open source | Cliente ("quero que continue sendo 100% ferramentas gratuitas e open source") | Projeto pessoal, 100% do autor |
| 2026-12-16 | Escopo | Trocar ApexCharts (licença deixou de ser MIT: "SEE LICENSE IN LICENSE.md") por Recharts (MIT) | PM | Cumprir a restrição open source |
| 2026-12-16 | Escopo | P1–P5 seguem as recomendações do analista (inflação global "valores de hoje"; moeda acompanha idioma; aportes reajustados; IR fora com nota "valores brutos"; 2 cenários) | PM (cliente não respondeu; pode revisar) | Cliente não escolheu; adotado o recomendado como padrão revisável |
| 2026-12-16 | Escopo | Escopo da v2 (01-escopo.md) segue para design | PM | Cliente não se opôs; ajustes possíveis depois |
| 2026-12-16 | Escopo | Manter hospedagem na Vercel (Hobby, grátis) e o Vercel Analytics | Cliente ("Manter Vercel e Analytics") | Grátis e já configurado; o código do app segue 100% open source |
| 2026-12-16 | Processo | Commits atômicos (um assunto por commit) e PR de `feat/repaginada-v2` → `main` para revisão do cliente antes de produção; o merge é do cliente | Cliente | Facilitar o review do código |
| 2026-12-16 | Design | Destaque roxo `#6B21A8` (mais sóbrio) | Cliente | "mais sóbria" |
| 2026-12-16 | Design | Fundo do tema escuro grafite-ameixa (derivado da paleta) | Cliente | Mantém a identidade roxa |
| 2026-12-16 | Design | Navegação no desktop: segmented control no topo; mobile: tab bar inferior | Cliente | Só 4 seções; mais espaço para gráficos |
| 2026-12-16 | Design | Gráfico da Calculadora: área empilhada | Cliente | Mostra a "bola de neve" dos juros |
| 2026-12-16 | Design | Fonte: pilha do sistema (sem download) | PM (recomendação do designer; cliente pode revisar) | Aparência nativa, zero custo/licença |
| 2026-12-16 | Design | Durações omitem a parte zerada ("33 anos"); cenário B nasce como cópia do A com taxa +2 p.p.; valor nominal equivalente = real × (1+π_a)^anos | PM | Pontos abertos do designer, detalhes de produto sem impacto de escopo |
| 2026-12-16 | Front-end | Stack: Next.js 16.5 (App Router, páginas estáticas), React 19, TypeScript 6.0, Tailwind CSS 4, Recharts 3, lucide-react, Vitest 5 e ESLint 9 | Front-end | TypeScript 7 e ESLint 10 ainda não são aceitos pelo `eslint-config-next`/`eslint-plugin-react`; todas as licenças são OSI (MIT/ISC/Apache) |
| 2026-12-16 | Front-end | i18n com dicionário próprio tipado (sem next-intl) e teste de paridade de chaves/placeholders | Front-end | O mais simples que atende; zero dependência |
| 2026-12-16 | Front-end | Rotas `/pt`, `/pt/meta`, `/pt/renda`, `/pt/comparar`, `/en`, `/en/goal`, `/en/income`, `/en/compare`; a raiz redireciona por cookie de escolha manual > `Accept-Language` (pt* → PT; outro → EN) > PT, via `redirects` do next.config (sem middleware) | Front-end | Mantém todas as páginas estáticas e dá pageviews por seção no Analytics |
| 2026-12-16 | Front-end | Entradas em forma canônica (independente do idioma) e lembradas no `localStorage` | Front-end | A troca de idioma recarrega o layout raiz; sem isso as entradas se perderiam (CA6.1). Cobre também o "Could" de lembrar entradas |
| 2026-12-16 | Front-end | Trocar a unidade da taxa converte para a taxa equivalente (10% a.a. → 0,7974% a.m.); trocar a unidade do prazo converte (10 anos → 120 meses). Prazo é inteiro (1–100 anos ou 1–1.200 meses) | Front-end | Evita erro de faixa ao trocar a unidade; prazo fracionário em anos não está no escopo |
| 2026-12-16 | Front-end | Renda passiva usa o prazo compartilhado (o mesmo da Calculadora) para "renda ao fim do prazo" | Front-end | Escopo não define um prazo próprio; mantém uma entrada a menos |
| 2026-12-16 | Front-end | Comparar: o cenário A é ligado às entradas compartilhadas e não pode ser removido; o B é derivado do A (+2 p.p. ao ano; se o A estiver em taxa mensal, usa a anual equivalente + 2 p.p.) até ser editado; "Adicionar cenário" copia o A; "Duplicar"/"Remover" são botões visíveis em vez do menu ⋯ | Front-end | "Diferença vs. A" precisa de um A estável; botões visíveis são mais simples e acessíveis que um menu |
| 2026-12-16 | Front-end | Variante "aportes fixos nominais" (E8) existe no motor e nos testes, sem controle na UI | Front-end | É "Should"; a premissa aprovada é aportes reajustados |
| 2026-12-16 | Front-end | Valores ≥ 1e15 em forma compacta e ≥ 1e18 em notação científica; nunca NaN/Infinity | Front-end | Regra 4.9 do escopo; Intl não tem unidade compacta acima de trilhão |
