# Briefing — Interest Calc v2 (repaginada)

Data: 2026-12-16 · Branch: `feat/repaginada-v2` · PM: Claude

## Objetivo
Transformar o Interest Calc (calculadora de juros compostos em React/CRA, publicada na Vercel) num "projetinho" mais completo e bonito:
1. Corrigir os problemas encontrados na revisão do código.
2. Repaginar a UI seguindo as noções de design da Apple (Human Interface Guidelines): mais sóbria, mas **aproveitando a paleta de cores atual**.
3. Adicionar novas análises/dashboards, cada uma em sua própria seção/página.

## Pedido do cliente (palavras dele)
> "quero que você analise o projeto, quero que você melhore, corrija os erros que você encontrou, depois quero que você melhore a UI, seguindo as noções de design da Apple, quero uma coisa um pouco mais sóbria, mas a paleta de cores ainda está legal, então quero que você aproveite a paleta que já temos mas faça uma coisa mais bacana. Se possível, eu queria mais dashboards, eu queria outros tipos de análise, por exemplo, quando eu vou ter determinada renda passiva, quando eu vou bater 1 milhão ou outro valor, e etc. Então isso pode ficar em sessões diferentes ali. E basicamente eu quero uma repaginada"

## Decisões do cliente (kickoff)
- **Idioma/moeda:** Bilíngue (PT/EN). (Moeda acompanha: R$ em PT, US$ em EN, ou seletor — a definir pelo analista/designer.)
- **Stack:** "next talvez?" → migrar de Create React App para **Next.js** (combina com a Vercel, onde o app já é publicado).
- **Tema:** Escuro + claro automático (segue o sistema); o roxo vira cor de destaque.
- **Análises da v2 (todas):** Meta de patrimônio · Renda passiva · Inflação / valor real · Comparar cenários.

## Problemas encontrados na revisão (a corrigir)
1. Moeda misturada (`$1.234,56`) e `formatCurrency` duplicada em 3 arquivos.
2. Gráfico: opção `plot.bar.horizontal` inválida (ApexCharts lê `plotOptions`); uso de `document.querySelector("#chart")` em vez de ref.
3. `key={JSON.stringify(resultado)}` em App.tsx (serializa até 1.200 meses 2× por cálculo).
4. Tipo de `investmentOverTime` repetido em 4 arquivos.
5. Arquivo `ConpundInterestForm.tsx` com erro de digitação.
6. "Monthly value" obrigatório embora vazio seja tratado como 0.
7. CRA descontinuado, TypeScript 4.9, sem testes (nem do cálculo).

## Paleta atual (manter)
`main-purple #2B1464`, roxo `#6b21a8`/`purple-700`, `chart-green #00E396`, `chart-blue #008FFB`, `header-orange #F4A261`, `header-turquoise #2a9d8f`.

## Restrições
- 100% client-side; sem back-end, sem banco, sem login.
- Sem anúncios (premissa do README: "without ads and with reliable results").
- Manter Vercel Analytics e os links de LinkedIn/GitHub do autor.
- Nada de deploy em produção sem aprovação explícita do cliente.

## Fluxo escolhido
Kickoff → **analista-negocios** (escopo + critérios) → ✋ aprovação do cliente → **designer** (design system Apple-like) → ✋ cliente se houver alternativas → **frontend** (migração Next.js, correções, UI, dashboards) → verificação pelo PM (build, testes, app rodando; não há QA na equipe) → **devops** só se o cliente quiser publicar → entrega.
Sem DBA/back-end: o app não tem servidor nem dados persistidos.

## Restrição adicional (cliente, 2026-12-16)
> "eu quero que continue sendo 100% ferramentas gratuitas e open source, ok?"
Toda biblioteca nova precisa de licença OSI (MIT, Apache-2.0, BSD, ISC...). ApexCharts sai (licença própria); gráficos com Recharts (MIT).
