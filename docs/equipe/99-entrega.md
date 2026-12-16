# Entrega — Interest Calc v2

Data: 2026-12-16 · Branch: `feat/repaginada-v2` (não enviada; `main` intacta)

## O que foi entregue
- **Migração** de Create React App para **Next.js 16** (App Router) + TypeScript + Tailwind 4 + **Vitest**. ApexCharts trocado por **Recharts** (MIT); todas as dependências com licença open source.
- **Correção dos 7 problemas da revisão**: formatação de moeda única por idioma (`src/lib/format.ts`), gráfico sem `querySelector` nem opção inválida, fim do `key={JSON.stringify}`, tipo `MonthPoint` único, arquivo com nome errado removido, aporte opcional, ferramentas atualizadas com testes.
- **Motor de cálculo puro** (`src/lib/`), mês a mês, com taxa equivalente; 87 testes, incluindo os exemplos de referência E1–E10 do escopo.
- **Nova UI** no estilo Apple: tema claro/escuro automático, roxo `#6B21A8` como destaque, fundo escuro grafite-ameixa, barra superior translúcida com abas (desktop) e tab bar inferior (mobile), recálculo ao digitar, acessibilidade (foco, aria, alvos de 44px, reduced motion).
- **Bilíngue** PT/EN com rotas por idioma; moeda acompanha o idioma (R$ / US$); a raiz redireciona pelo idioma do navegador.
- **Seções**: Calculadora (`/pt`, `/en`), Meta de patrimônio (`/pt/meta`, `/en/goal`), Renda passiva (`/pt/renda`, `/en/income`), Comparar cenários (`/pt/comparar`, `/en/compare`).
- **Chave global "valores de hoje"** (inflação, taxa real, aportes reajustados) em todas as seções.
- Entradas compartilhadas entre seções e lembradas no navegador (localStorage).

## Verificação feita pelo PM
- `npx vitest run`: 87/87 testes passando · `tsc --noEmit`: ok · `eslint .`: ok · `npm run build`: ok (8 páginas estáticas).
- Conferência dos exemplos E1–E5 por cálculo independente: batem exatamente.
- App aberto no navegador: as 4 seções no tema escuro (desktop) e a Calculadora no tema claro (mobile, EN). Testados: valor com vírgula e ponto (`1.500,50`), taxa 0% (R$ 190.060,00, correto) e chave de inflação (R$ 251.460,29 em valores de hoje e ≈ R$ 390.510,15 nominais, conferidos à parte). Nenhum erro no console.
- Não testado: Lighthouse, leitor de tela, todas as telas no tema claro e a tabela de casos de borda 4.9 do escopo inteira.

## Como rodar
```
npm install
npm run dev      # http://localhost:3000
npx vitest run   # testes
npm run build    # build de produção
```

## Antes de fazer o merge na main (IMPORTANTE)
A Vercel publica a `main` em produção. No projeto da Vercel, **troque o Framework Preset de "Create React App" para "Next.js"** e remova o override de Output Directory (`build`), se houver. Node 20.9+ (recomendado 22/24 LTS). Sem isso, o deploy da v2 falha. Nenhuma variável de ambiente é necessária.

## Pendências e próximos passos
- Revisão visual completa no tema claro, Lighthouse e leitor de tela.
- Breve "flash" dos valores de exemplo antes de carregar os valores salvos, e recarga completa ao trocar de idioma.
- O `next dev` gera um `AGENTS.md` na raiz (não versionado); decidir se ignora, versiona ou desliga.
- O projeto não tem arquivo LICENSE.
- "Seria bom" do escopo: simulação na URL para compartilhar, 3º cenário como padrão, aportes fixos com inflação como opção na tela, alíquota de IR simples.
