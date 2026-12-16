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
