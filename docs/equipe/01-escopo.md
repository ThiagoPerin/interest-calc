# 01 — Escopo da v2 (repaginada)

Data: 2026-12-16 · Autor: Analista de Negócios · Status: **proposta, aguardando aprovação do cliente**
Entradas: `00-briefing.md`, `decisoes.md`, `src/utils/Calculations.ts`, `src/components/forms/ConpundInterestForm.tsx`.

Convenção: **[suposição]** = não verificado, a confirmar. **[cliente]** = depende de resposta do cliente (ver fim do documento).

---

## 1. Público-alvo e proposta de valor

### Público
- **Primário:** pessoa física brasileira que investe (ou quer começar) e pensa em metas de longo prazo: "quando chego a R$ 1 milhão?", "quando vivo de renda?". Usa celular e desktop. **[suposição]**: o tráfego atual vem principalmente do LinkedIn/GitHub do autor, ou seja, devs e profissionais de tecnologia.
- **Secundário:** público de língua inglesa (portfólio do autor, interesse em FIRE / Financial Independence, Retire Early).

### O que já existe (referência rápida)
| Ferramenta | O que faz bem | Lacuna que nos interessa |
|---|---|---|
| Calculadoras de portais BR (InfoMoney, Investidor10, Suno, Investnews) | Juros compostos básicos; algumas respondem "quanto aportar para a meta" | Cada pergunta numa página/ferramenta diferente, com muitos anúncios e captura de lead; sem valor real integrado |
| Clube dos Poupadores | Simulador de independência financeira e "Regra dos 4%" | Visual datado; ferramentas separadas; parte do conteúdo vinculada à venda de livro |
| Guardar Dinheiro | "Quantos anos até R$ 1 milhão" e "quanto preciso para viver de renda" | Calculadoras isoladas, sem comparar cenários |
| Investimentos.com.br | Usa taxa equivalente (não divide a taxa anual por 12), que é o correto | Só juros compostos |
| Internacionais (Networthify, engaging-data FIRE, Omni) | Foco em FIRE, taxa de retirada, taxa de poupança | Só em inglês/USD; o Networthify recebe críticas pela forma como trata a taxa de retirada |

Fontes: busca web em 2026-12-16 (links no fim). Não auditei as fórmulas dessas ferramentas.

### Proposta de valor
> **"As perguntas sobre seu futuro financeiro num lugar só: quanto terei, quando chego lá e quando vivo de renda. Em valores de hoje, sem anúncios, sem cadastro."**

Diferenciais realistas (o mercado de calculadoras é saturado; não vamos ganhar por ter "mais uma calculadora"):
1. **Várias perguntas, uma entrada só:** os dados preenchidos (valor inicial, aporte, taxa) valem para todas as seções.
2. **Valor real transversal:** um único interruptor "valores de hoje" vale para o app inteiro.
3. **Sem anúncios, sem login, sem captura de e-mail**, rápido e bilíngue.
4. Cálculo transparente (premissas visíveis) e testado.

Avaliação honesta de fit: como produto comercial, o fit é baixo (há muitas alternativas gratuitas). Como **projeto de portfólio útil e de qualidade**, o fit é alto. O escopo abaixo foi dimensionado para isso: pequeno, bem acabado e correto.

---

## 2. Mapa de seções / páginas da v2

| # | Seção | Pergunta que responde | Prioridade |
|---|---|---|---|
| 1 | **Calculadora** (página inicial) | "Quanto terei em N anos?" | Must |
| 2 | **Meta de patrimônio** | "Quando atinjo R$ X?" e "Quanto preciso aportar para atingir R$ X em N anos?" | Must |
| 3 | **Renda passiva** | "Quando terei renda de R$ Y/mês?" e "Que renda meu patrimônio gera?" | Must |
| 4 | **Comparar cenários** | "Qual a diferença entre A, B (e C)?" | Must (2 cenários) / Should (3º cenário) |
| — | **Inflação / valor real** | "Quanto isso vale em dinheiro de hoje?" | Must, como **opção transversal** |

### Recomendação: inflação como opção transversal (não como página própria)
- Um controle global **"Mostrar em valores de hoje"** (liga/desliga) + campo **"Inflação anual estimada"**, visível em todas as seções.
- Quando ligado, todas as saídas (números, gráficos, tabelas, metas) passam a ser em valores de hoje, com um selo/legenda indicando isso.
- Por quê: inflação não é uma pergunta isolada; ela muda a resposta de todas as outras. Isso vale principalmente para a renda passiva (uma renda nominal de R$ 10 mil daqui a 30 anos engana). Uma página separada obrigaria o usuário a redigitar tudo e repetiria a calculadora.
- Complemento (Should): na Calculadora, quando a inflação estiver ligada, mostrar lado a lado "valor nominal" e "valor de hoje" para o usuário entender a diferença.

### Estado compartilhado entre seções
- As entradas comuns (valor inicial, aporte mensal, taxa, unidade da taxa, inflação e o interruptor) são **compartilhadas** entre as seções: trocar de página não apaga o que foi digitado.
- Should: refletir as entradas na URL (query string) para permitir compartilhar e salvar como favorito uma simulação. Isso não exige back-end.
- Could: lembrar as últimas entradas no `localStorage`.

Navegação, ordem visual e layout ficam com o designer.

---

## 3. Seções: histórias, entradas, saídas e critérios de aceite

### 3.0 Entradas comuns e validação (valem para todas as seções)

| Campo | Obrigatório | Mín. | Máx. | Padrão | Observações |
|---|---|---|---|---|---|
| Valor inicial | Não (vazio = 0) | 0 | 1.000.000.000 | 10.000 **[suposição]** | Moeda conforme a seção 5 |
| Aporte mensal | **Não** (vazio = 0) | 0 | 100.000.000 | 1.000 **[suposição]** | Corrige o bug 6 (hoje é obrigatório) |
| Taxa de juros | Sim | **0** | 100% a.a. / 6% a.m. | 10% a.a. **[suposição]** | Unidade: anual ou mensal. Hoje o máximo é 10.000% a.a., o que é irreal; 6% a.m. ≈ 101% a.a., coerente com o teto anual |
| Prazo | Sim (onde aplicável) | 1 mês | 100 anos / 1.200 meses | 10 anos | Unidade: anos ou meses |
| Inflação anual | Só se o interruptor estiver ligado | 0 | 50% a.a. | PT: 4,5% / EN: 3,0% **[suposição]** | |
| Interruptor "valores de hoje" | — | — | — | Desligado | Desligado preserva o comportamento atual |

Regras gerais de validação:
- **V1.** Valor fora dos limites → mensagem de erro inline no campo, no idioma ativo, e nenhum resultado é exibido nem atualizado com valor inválido. Não usar `NaN`, `Infinity` nem "R$ NaN" em lugar algum.
- **V2.** Taxa 0% é permitida e produz resultado correto (sem divisão por zero; ver regra C6).
- **V3.** Em PT, o campo aceita `10.000,50` e também `10000,50` / `10000.50`. Em EN, aceita `10,000.50` / `10000.50`. Valores negativos são rejeitados.
- **V4.** Exemplos pré-preenchidos (Should): ao abrir o app, os campos vêm com os valores padrão para que os gráficos já apareçam. **[suposição]** de que isso melhora a primeira impressão; o designer pode preferir campos vazios.
- **V5.** Recalcular automaticamente ao editar (com debounce) é uma sugestão de UX para o designer; o cálculo é barato (no máximo 1.200 iterações).

---

### 3.1 Calculadora (juros compostos)

**Histórias**
- **H1.1** Como investidor, quero informar valor inicial, aporte mensal, taxa e prazo para saber quanto terei ao final, quanto investi e quanto rendeu de juros.
- **H1.2** Como investidor, quero ver a evolução no tempo (gráfico) para entender o efeito dos juros compostos.
- **H1.3** Como investidor, quero uma tabela por ano (e opcionalmente por mês) para conferir os números.
- **H1.4** (Should) Como investidor, quero ver a taxa equivalente (anual ↔ mensal) ao lado do campo para não confundir as unidades.
- **H1.5** (Could) Como investidor, quero exportar a tabela em CSV.

**Saídas**
- Cards: Valor final · Total investido · Total em juros. Com inflação ligada, também "Valor final em valores de hoje".
- Gráfico de evolução: total investido x juros acumulados (ou patrimônio total) ao longo do tempo.
- Tabela: visão **anual por padrão** (ano, aportes no ano, juros no ano, total investido, juros acumulados, patrimônio). A visão mensal é opcional (até 1.200 linhas, então paginar ou virtualizar).

**Critérios de aceite**
- **CA1.1** Exemplo de referência **E1** (seção 4.8): valor final **R$ 225.801,28**, investido **R$ 130.000,00**, juros **R$ 95.801,28** (tolerância ±R$ 0,01).
- **CA1.2** Com taxa 0%, P = 10.000, aporte 1.000, 10 anos → valor final R$ 130.000,00 e juros R$ 0,00.
- **CA1.3** Taxa 0,797414% **a.m.** por 120 meses dá o mesmo resultado que 10% **a.a.** por 10 anos (±R$ 1,00): prova a equivalência de taxas.
- **CA1.4** Prazo de 10 anos é idêntico a 120 meses.
- **CA1.5** A última linha da tabela é igual aos cards (mesmo valor, mesma formatação).
- **CA1.6** Moeda formatada corretamente em PT e EN (ver seção 5); nunca aparece `$1.234,56` (bug 1).
- **CA1.7** Aporte vazio é tratado como 0, sem erro de validação.

---

### 3.2 Meta de patrimônio

Dois modos na mesma seção:
- **Modo A, "Quando atinjo?":** dado P, aporte e taxa, em que mês o patrimônio atinge a meta X.
- **Modo B, "Quanto aportar?":** dado P, taxa, meta X e prazo N, qual aporte mensal é necessário.

**Histórias**
- **H2.1** Como investidor, quero saber em quanto tempo (anos e meses) e em que mês/ano eu atinjo R$ 1 milhão ou outro valor.
- **H2.2** Como investidor, quero saber quanto preciso aportar por mês para atingir minha meta num prazo definido.
- **H2.3** (Should) Como investidor, quero ver marcos intermediários (ex.: R$ 100 mil, R$ 250 mil, R$ 500 mil, R$ 1 mi) com o tempo até cada um.
- **H2.4** (Should) Como investidor, quero ver a linha da meta no gráfico de evolução.

**Entradas adicionais**
| Campo | Mín. | Máx. | Padrão |
|---|---|---|---|
| Meta (R$ / US$) | > 0 | 10.000.000.000 | 1.000.000 |
| Prazo (só no modo B) | 1 mês | 100 anos | 20 anos |

**Saídas**
- Modo A: "Você atinge {meta} em **{a} anos e {m} meses** (mês {n}, ≈ {mês/ano})"; patrimônio nesse mês; total investido até lá; gráfico com a linha da meta.
- Modo B: "Aporte necessário: **{valor}/mês**"; total investido; juros; gráfico.
- Mês/ano estimado: o mês 1 é o mês seguinte ao atual (data do navegador).

**Critérios de aceite**
- **CA2.1 (E2)** P = 10.000, aporte 1.000, 10% a.a., meta 1.000.000 → **mês 267 = 22 anos e 3 meses**. O patrimônio no mês 266 é ≈ R$ 994.480 (< meta) e no mês 267 é ≈ R$ 1.003.411 (≥ meta), tolerância ±R$ 5.
- **CA2.2 (E3)** Modo B: P = 10.000, 10% a.a., meta 1.000.000, 20 anos → aporte necessário **≈ R$ 1.298,59/mês** (±R$ 0,05). Conferência: simular com esse aporte resulta em ≥ R$ 999.999 no mês 240.
- **CA2.3** Meta ≤ valor inicial → mensagem "Meta já atingida" (mês 0); o modo B mostra aporte necessário R$ 0,00.
- **CA2.4** Modo B, quando só o valor inicial já atinge a meta no prazo → aporte R$ 0,00 com a mensagem "Seu valor inicial já alcança a meta nesse prazo". Nunca exibir aporte negativo.
- **CA2.5** Meta não atingida em 1.200 meses (ex.: P = 0, aporte 100, taxa 0%, meta 1.000.000) → mensagem "Meta não atingida em 100 anos", mostrando o patrimônio em 100 anos e sugerindo o modo B. Sem travar nem entrar em laço infinito.
- **CA2.6** Com o interruptor de inflação ligado, a meta é interpretada em **valores de hoje** e o texto deixa isso explícito.

---

### 3.3 Renda passiva

**Premissa recomendada:** um único parâmetro configurável, a **taxa de retirada anual** (padrão **4% a.a.**, a "regra dos 4%").
- Renda mensal = patrimônio × taxa de retirada ÷ 12.
- Patrimônio necessário = renda mensal desejada × 12 ÷ taxa de retirada.
- "Viver só dos rendimentos sem consumir o principal" equivale a usar como taxa de retirada a **taxa real** de rendimento. Should: um atalho "usar minha taxa real ({x}%)" preenche o campo com esse valor.
- Por quê: um parâmetro só é simples de explicar e cobre as duas escolas (regra dos 4% e "viver de rendimentos"). Usar a taxa nominal como rendimento superestima a renda (o principal perde poder de compra), por isso não é o padrão.
- Faixa de referência: estudos de retirada segura (EUA) apontam cerca de 4%, e 3,25–3,5% para aposentadoria precoce. No Brasil, juros reais historicamente mais altos fazem muitos usarem 4–6% **[suposição]**. Deixar uma nota explicativa curta na tela.

**Histórias**
- **H3.1** Como investidor, quero informar a renda mensal que desejo e saber quanto patrimônio preciso e **quando** chego lá.
- **H3.2** Como investidor, quero saber quanta renda mensal meu patrimônio projetado geraria ao fim de um prazo.
- **H3.3** Como investidor, quero ajustar a taxa de retirada e entender o que ela significa.
- **H3.4** (Should) Como investidor, quero ver no gráfico a renda passiva mensal crescendo ao longo do tempo, com a linha da renda desejada.

**Entradas adicionais**
| Campo | Mín. | Máx. | Padrão |
|---|---|---|---|
| Renda mensal desejada | > 0 | 100.000.000 | 10.000 (PT) / 5.000 (EN) **[suposição]** |
| Taxa de retirada anual | 1% | 15% | 4% |

**Saídas**
- Patrimônio necessário; tempo até atingi-lo (anos/meses, mês/ano), usando o mesmo motor da Meta (modo A).
- Renda mensal gerada pelo patrimônio ao fim do prazo informado.
- Gráfico da renda passiva mensal ao longo do tempo com a linha da renda desejada.
- Com inflação desligada: aviso contextual "Valores nominais: a renda futura terá menor poder de compra. Ligue 'valores de hoje'."

**Critérios de aceite**
- **CA3.1** Renda desejada 10.000/mês, retirada 4% → patrimônio necessário **R$ 3.000.000,00** (exato).
- **CA3.2 (E4)** P = 10.000, aporte 1.000, 10% a.a., inflação desligada, renda 10.000, retirada 4% → atinge no **mês 396 = 33 anos e 0 meses**.
- **CA3.3 (E5)** Mesmo caso com inflação **ligada** a 4,5% a.a. e aportes reajustados (taxa real 5,2632% a.a.) → atinge no **mês 606 = 50 anos e 6 meses**.
- **CA3.4** Patrimônio de R$ 1.000.000 com retirada 4% → renda de R$ 3.333,33/mês.
- **CA3.5** Inalcançável em 100 anos → mesma mensagem da CA2.5, adaptada.
- **CA3.6** A nota sobre a premissa da taxa de retirada aparece na tela nos dois idiomas.

---

### 3.4 Comparar cenários

**Histórias**
- **H4.1** Como investidor, quero comparar 2 cenários (ex.: aportar R$ 1.000 vs. R$ 1.500, ou 10% vs. 12% a.a.) para ver o impacto de cada variável.
- **H4.2** Como investidor, quero ver as curvas sobrepostas no mesmo gráfico e um quadro com as diferenças.
- **H4.3** (Should) Como investidor, quero um 3º cenário.
- **H4.4** (Should) Como investidor, quero "duplicar cenário" para mudar só uma variável.
- **H4.5** (Could) Como investidor, quero ver em que mês cada cenário atinge uma meta comum.

**Entradas:** por cenário, um nome editável (padrão "Cenário A/B/C"), valor inicial, aporte e taxa. **Prazo e inflação são comuns** a todos os cenários (para que o eixo do gráfico seja comparável). O cenário A começa com as entradas compartilhadas da Calculadora.

**Saídas:** gráfico com uma linha de patrimônio por cenário; tabela com valor final, total investido, juros e **diferença em relação ao cenário A** (absoluta e %).

**Critérios de aceite**
- **CA4.1 (E6)** A = E1 (10% a.a.), B = igual mas 12% a.a., 10 anos → A ≈ **R$ 225.801,28**, B ≈ **R$ 252.988,52** (±R$ 0,10), diferença ≈ **R$ 27.187** (+12,0%).
- **CA4.2** Cada cenário calculado aqui é idêntico ao que a Calculadora dá com as mesmas entradas.
- **CA4.3** Mínimo de 2 cenários e máximo de 3; não é possível remover abaixo de 2.
- **CA4.4** As cores dos cenários são distinguíveis também em tema escuro e por quem tem daltonismo (validação com o designer).

---

### 3.5 Inflação / valor real (transversal)

**Histórias**
- **H5.1** Como investidor, quero ligar "valores de hoje" e ver todos os resultados descontada a inflação.
- **H5.2** Como investidor, quero informar a inflação esperada.
- **H5.3** (Should) Como investidor, quero escolher se meus aportes são reajustados pela inflação ou fixos em valor nominal.

**Premissa padrão recomendada:** com o interruptor ligado, **os aportes são reajustados pela inflação** (mantêm o mesmo poder de compra). Matematicamente, isso equivale a calcular tudo com a **taxa real** e os valores digitados interpretados em dinheiro de hoje. É a premissa usual de planejamento FIRE, mais simples de explicar ("tudo em dinheiro de hoje") e consistente com metas e rendas em valores de hoje. **[cliente]**: confirmar (pergunta P3).

**Critérios de aceite**
- **CA5.1** Inflação 4,5% e nominal 10% a.a. → taxa real exibida de **5,26% a.a.** (5,2632%).
- **CA5.2 (E7)** E1 com inflação 4,5% e aportes reajustados → **≈ R$ 173.155,33** em valores de hoje (±R$ 1,00).
- **CA5.3 (E8, Should)** E1 com inflação 4,5% e aportes **fixos nominais** → valor nominal R$ 225.801,28, que em valores de hoje dá **≈ R$ 145.399,70** (±R$ 1,00).
- **CA5.4** Inflação maior que a taxa nominal → taxa real negativa; o app calcula normalmente (sem erro) e exibe um aviso "rendimento real negativo".
- **CA5.5** Desligar o interruptor restaura exatamente os valores nominais.
- **CA5.6** Todo número em valores de hoje tem indicação visual/textual disso (rótulo, legenda ou selo, a critério do designer).

---

## 4. Regras de cálculo (para o front-end)

### 4.1 Convenções
- Capitalização **mensal**; aporte no **fim de cada mês** (postecipado), como hoje. O mês 1 já recebe juros sobre o valor inicial e o primeiro aporte entra no fim do mês 1, sem render nesse mês.
- Cálculo em `number` (double) sem arredondar; **arredondar só na exibição** (2 casas). Testes com tolerância.
- O motor retorna números; a formatação de moeda fica numa única função utilitária por locale (corrige o bug 1).

### 4.2 Conversão de taxa (taxa equivalente, juros compostos)
- Anual → mensal: `i_m = (1 + i_a)^(1/12) − 1`. Ex.: 10% a.a. → 0,797414% a.m.
- Mensal → anual: `i_a = (1 + i_m)^12 − 1`.
- **Nunca** dividir a taxa anual por 12. O código atual já faz certo (`Math.pow(1 + rate, 1/12) - 1`); manter.

### 4.3 Motor único: simulação mês a mês (recomendado)
```
saldo_0 = P
para m = 1..N:
    juros_m = saldo_{m-1} × i
    saldo_m = saldo_{m-1} + juros_m + A
    investido_m = P + A × m
```
- Gera a série do gráfico e da tabela; o resumo é o último elemento. Com N ≤ 1.200 o custo é desprezível.
- Por quê: um motor só atende todas as seções, trata taxa 0 e taxa negativa sem caso especial e suporta aportes reajustados ou fixos. A fórmula fechada abaixo serve de **oráculo nos testes unitários**.
- Fórmula fechada (i ≠ 0): `FV(n) = P(1+i)^n + A × ((1+i)^n − 1) / i`. Para i = 0: `FV(n) = P + A × n`.

### 4.4 "Mês em que atinjo X" (Meta modo A e Renda passiva)
- **Recomendado:** busca no laço da 4.3. Retornar o **primeiro m** com `saldo_m ≥ X`; se `X ≤ P`, retornar 0 ("já atingida"); se não atingir até m = 1.200, retornar "não atingida".
- Fórmula com log (só para teste ou checagem, quando i > 0 e A ≥ 0):
  `n = ln((X + A/i) / (P + A/i)) / ln(1 + i)`; mês = `ceil(n)`.
  Com i = 0: `n = (X − P) / A` (se A > 0).
- Por que o laço: a fórmula quebra com i ≤ 0, A = 0 combinado com P = 0, aportes reajustados e a variante com inflação e aportes fixos. O laço não tem esses casos.

### 4.5 Aporte necessário para meta em prazo (Meta modo B)
- `A = (X − P(1+i)^N) × i / ((1+i)^N − 1)`, com i ≠ 0.
- Com i = 0: `A = (X − P) / N`.
- Se `A ≤ 0` → exibir 0 com a mensagem da CA2.4.
- Com inflação ligada (aportes reajustados): usar a taxa real e X em valores de hoje; o resultado é o aporte **em valores de hoje**, que deve ser reajustado pela inflação a cada ano (dizer isso no texto).
- Se a variante "aportes fixos nominais" (P3) for aprovada: com inflação ligada, a meta em valores de hoje vira meta nominal `X_nom = X × (1+π_a)^(N/12)` e a fórmula é aplicada com a taxa nominal.

### 4.6 Renda passiva
- `R_mensal = patrimônio × s / 12`, onde s é a taxa de retirada anual (padrão 0,04).
- `Patrimônio necessário = R_desejada × 12 / s`; o tempo até atingi-lo usa a 4.4.
- Convenção: s / 12 (simples), como na regra dos 4%: retirar 4% do patrimônio por ano, dividido em 12 parcelas. Documentar na nota da tela.

### 4.7 Inflação / valor real
- Taxa real anual: `r_a = (1 + i_a) / (1 + π_a) − 1`. Mensal: `r_m = (1 + r_a)^(1/12) − 1`, equivalente a `(1 + i_m) / (1 + π_m) − 1`.
- **Aportes reajustados (padrão recomendado):** rodar o motor 4.3 com `i = r_m`; o resultado já está em valores de hoje.
- **Aportes fixos nominais (variante, Should):** rodar com `i = i_m` (nominal) e deflacionar cada ponto: `real_m = saldo_m / (1 + π_m)^m`. Para "mês em que atinjo X em valores de hoje", comparar `real_m ≥ X`.
- O "total investido" em valores de hoje, na variante fixa, também é deflacionado mês a mês. Na variante reajustada, é `P + A × m` em valores de hoje.

### 4.8 Exemplos de referência (casos de teste)
Notação: P = valor inicial, A = aporte mensal; 10% a.a. ⇒ i_m = 0,00797414043; 12% a.a. ⇒ i_m = 0,0094887929; real 5,2632% a.a. ⇒ i_m = 0,0042835896.

| ID | Entradas | Resultado esperado | Tolerância |
|---|---|---|---|
| E1 | P 10.000 · A 1.000 · 10% a.a. · 10 anos | Final **225.801,28** · Investido 130.000,00 · Juros 95.801,28 | ±0,01 |
| E1-zero | Igual a E1 com taxa 0% | Final 130.000,00 · Juros 0,00 | exato |
| E1-mensal | P 10.000 · A 1.000 · 0,797414% a.m. · 120 meses | ≈ 225.801 | ±1,00 |
| E2 | P 10.000 · A 1.000 · 10% a.a. · meta 1.000.000 | **Mês 267** (22a 3m); mês 266 ≈ 994.480; mês 267 ≈ 1.003.411 | mês exato; saldos ±5 |
| E3 | P 10.000 · 10% a.a. · meta 1.000.000 · 20 anos | Aporte **≈ 1.298,59** | ±0,05 |
| E4 | P 10.000 · A 1.000 · 10% a.a. · renda 10.000 · s 4% | Patrimônio 3.000.000 · **mês 396** (33a 0m) | mês exato |
| E5 | E4 + inflação 4,5% (aportes reajustados) | **Mês 606** (50a 6m) | mês exato |
| E6 | E1 com 12% a.a. | Final **≈ 252.988,52** (dif. vs E1 ≈ +27.187, +12,0%) | ±0,10 |
| E7 | E1 + inflação 4,5%, aportes reajustados | **≈ 173.155,33** (valores de hoje) | ±1,00 |
| E8 | E1 + inflação 4,5%, aportes fixos | Nominal 225.801,28 → **≈ 145.399,70** de hoje | ±1,00 |
| E9 | Meta ≤ P (P 50.000, meta 10.000) | "Meta já atingida", mês 0 | — |
| E10 | P 0 · A 100 · 0% · meta 1.000.000 | "Não atingida em 100 anos"; saldo em 1.200 meses = 120.000,00 | exato |

Valores calculados à mão pelo analista e conferidos pela fórmula fechada. Se um teste divergir por mais que a tolerância, sinalizar ao analista antes de "ajustar" o teste.

### 4.9 Casos de borda (resumo)
| Caso | Comportamento |
|---|---|
| Taxa 0% | Crescimento linear; sem divisão por zero (o código atual gera NaN com i = 0) |
| Taxa real negativa | Calcula normalmente; aviso de rendimento real negativo |
| Meta ≤ P | Mês 0, "já atingida" |
| Meta inalcançável em 1.200 meses | "Não atingida em 100 anos" + patrimônio em 100 anos |
| Aporte necessário ≤ 0 | Exibir 0 com a mensagem explicativa |
| Valores enormes (P 1e9, 100% a.a., 100 anos) | Não exibir `Infinity`; se passar de ~1e15, mostrar em notação compacta ("R$ 1,2 quatrilhão" / "1.2Q") ou avisar "valor fora da escala" |
| Campos vazios/inválidos | Sem resultado; mensagem inline (V1) |

---

## 5. Bilíngue (PT/EN)

| Item | PT (pt-BR) | EN (en-US) |
|---|---|---|
| Textos de UI, mensagens de erro, notas de premissa | Português | Inglês |
| Separadores numéricos | 1.234.567,89 | 1,234,567.89 |
| Moeda (recomendação) | R$ (BRL) | US$ / $ (USD) |
| Percentual | 10,5% | 10.5% |
| Datas (mês/ano estimado) | mar. de 2049 | Mar 2049 |
| Duração | "22 anos e 3 meses" | "22 years and 3 months" (plural correto) |
| Rótulos de gráfico e tabela | Traduzidos | Traduzidos |
| Padrões sugeridos | Inflação 4,5%; renda 10.000 | Inflação 3%; renda 5.000 **[suposição]** |

- Formatação sempre via `Intl.NumberFormat` / `Intl.DateTimeFormat` com o locale ativo e `style: 'currency'`, numa **única** função utilitária.
- Idioma inicial: `navigator.language` (pt* → PT; demais → EN), com seletor manual visível; a escolha é lembrada (localStorage ou rota `/pt` e `/en`, decisão técnica do front-end. Rotas por idioma ajudam no SEO).
- **Moeda: recomendo atrelá-la ao idioma na v2** (PT → BRL, EN → USD). É mais simples, cobre os dois públicos e não há conversão cambial (o cálculo é igual em qualquer moeda; só muda o símbolo). Um seletor separado de moeda fica como Could. **[cliente]** (pergunta P2).
- Critério: **CA6.1** trocar o idioma atualiza textos, formato e símbolo sem perder as entradas nem recalcular valores diferentes. **CA6.2** nenhum texto fixo sem tradução (checagem: as chaves de tradução PT e EN têm o mesmo conjunto).

---

## 6. Fora do escopo da v2 (explícito)

- Login, contas, salvar simulações em servidor, qualquer back-end ou banco.
- Anúncios, captura de e-mail/lead, rastreamento além do Vercel Analytics atual.
- **Imposto de renda / IOF detalhado** (tabela regressiva, come-cotas, isenções de LCI/LCA, PGBL/VGBL). Recomendo deixar fora: depende do produto, do prazo de cada aporte e de regra que muda com a legislação. Geraria risco alto de número errado com aparência de precisão. A v2 exibe a nota "Valores brutos, antes de impostos e taxas". Alternativa simples possível no futuro: um campo "alíquota efetiva sobre os juros (%)". **[cliente]** (pergunta P4).
- Taxas de administração/corretagem; aportes com valor variável ao longo do tempo (ex.: aumento salarial); aportes diários; capitalização diária.
- Fase de retirada/decumulação detalhada (simular o patrimônio sendo consumido ano a ano, Monte Carlo, sequência de retornos).
- Cotações reais (Selic, CDI, IPCA) via API. Os valores padrão são fixos no código.
- Conversão cambial entre BRL e USD.
- Recomendação de investimentos. O app é educativo; incluir aviso de que não é recomendação.
- Deploy em produção sem aprovação explícita do cliente (já no briefing).

---

## 7. Priorização

### MVP da v2 (Must)
1. Migração Next.js + correção dos bugs 1–7 do briefing (inclui testes unitários do motor com os casos E1–E10).
2. Motor de cálculo único (4.3) + formatação única por locale.
3. **Calculadora** com cards, gráfico e tabela anual.
4. **Meta de patrimônio**: modos A e B.
5. **Renda passiva** com taxa de retirada configurável (padrão 4%).
6. **Comparar cenários** com 2 cenários.
7. **Inflação transversal** com aportes reajustados.
8. **Bilíngue PT/EN** com moeda atrelada ao idioma.
9. Tema claro/escuro automático (decisão já tomada; execução do designer/front-end).
10. Validações e casos de borda da seção 4.9; aviso "valores brutos / não é recomendação".

### Seria bom (Should)
- 3º cenário + "duplicar cenário".
- Variante "aportes fixos nominais" (E8).
- Marcos intermediários na Meta; linha da meta/renda nos gráficos.
- Estado na URL (compartilhar simulação).
- Taxa equivalente exibida ao lado do campo; data estimada (mês/ano).
- Atalho "usar minha taxa real" na Renda passiva.
- Campos pré-preenchidos com exemplo.

### Could (se sobrar tempo)
- Exportar CSV; tabela mensal virtualizada; lembrar entradas no localStorage; seletor de moeda independente; meta comum no comparador.

### Won't (v2)
- Tudo da seção 6.

---

## 8. Métricas de sucesso

| Métrica | Alvo | Como medir |
|---|---|---|
| Correção do cálculo | 100% dos casos E1–E10 passando no CI/local | Testes unitários |
| Uso das novas seções | ≥ 30% das visitas abrem ao menos uma seção além da Calculadora **[suposição]** | Vercel Analytics (pageviews por rota). Eventos customizados podem exigir plano pago **[suposição]**; por isso, usar rotas distintas por seção |
| Qualidade técnica | Lighthouse ≥ 90 em Performance e Acessibilidade (mobile) | Lighthouse no build de preview |
| Zero estados quebrados | Nenhum `NaN`/`Infinity`/"R$ NaN" nos casos de borda | Teste manual pelo PM com a tabela 4.9 |
| Bilíngue completo | 0 chaves faltando entre PT e EN | Teste/script de paridade de chaves |

---

## 9. Riscos

| Risco | Impacto | Mitigação |
|---|---|---|
| Usuário interpreta a simulação como promessa/recomendação | Médio | Aviso fixo "simulação educativa; valores brutos; rentabilidade passada não garante futura" |
| Premissa de inflação (reajustar ou não os aportes) muda muito o resultado (E7 vs. E8: −16%) | Alto (confusão) | Premissa explícita na tela; pergunta P3 ao cliente |
| Taxa de retirada de 4% vista como "verdade" | Médio | Campo configurável + nota curta sobre a origem (EUA) e a faixa usual |
| Entrada numérica bilíngue (vírgula x ponto) gera valor errado em silêncio | Alto | Regra V3 + testes de parsing |
| Escopo cresce (IR, decumulação, APIs) | Médio | Seção 6 explícita |
| Migração Next.js consome a maior parte do esforço | Médio | Motor de cálculo isolado e testado primeiro, independente de framework |

---

## Perguntas para o cliente (resumo; detalhes no HANDOFF)
- **P1.** Inflação como opção transversal (recomendado) ou página própria?
- **P2.** Moeda atrelada ao idioma (recomendado) ou seletor separado?
- **P3.** Com inflação ligada, os aportes são reajustados (recomendado), fixos, ou o usuário escolhe?
- **P4.** IR fora da v2 (recomendado), alíquota efetiva simples, ou IR detalhado?
- **P5.** Comparador com 2 cenários no MVP e 3º como Should (recomendado), ou 3 desde o início?

## Fontes (pesquisa 2026-12-16)
- [Clube dos Poupadores – simuladores](https://clubedospoupadores.com/simuladores)
- [Guardar Dinheiro – calculadoras](https://www.guardardinheiro.com.br/categoria/calculadoras)
- [Investimentos.com.br – calculadora de juros compostos](https://investimentos.com.br/simulador/calculadora-de-juros-compostos/)
- [Investidor10 – juros compostos](https://investidor10.com.br/calculadoras/juros-compostos/)
- [Investnews – calculadora de juros compostos](https://investnews.com.br/ferramentas/calculadoras/calculadora-de-juros-compostos/)
- [Networthify (Rob Berger)](https://robberger.com/tools/networthify)
- [Networthify – crítica sobre a taxa de retirada](https://networthify.uservoice.com/forums/165071-networthify/suggestions/10390077-withdrawal-rate-is-backward)
- [ChooseFI – early retirement calculators](https://www.choosefi.com/early-retirement-calculators/)
- [engaging-data – FIRE calculator](https://engaging-data.com/?p=908)
