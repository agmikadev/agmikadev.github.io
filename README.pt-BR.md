# Star System Portfolio

> English version: [README.md](README.md)

Portfolio 3D de **Mikael Angelo**, desenvolvedor full stack. O sistema solar é
um índice visual: cada planeta representa uma área real (Design, Front-end,
Back-end, Dados & Algoritmos, Infra & Deploy) e o cinturão representa a camada
de **IA & Agentic**. Os projetos são o conteúdo principal — a metáfora espacial
é a forma de navegar, não a história.

## Dois fluxos de navegação

- **ÓRBITA (padrão, fluxo compassado):** explorar o sistema, abrir planetas,
  ler os cases e navegar pelo cinturão de IA no tempo do visitante.
- **SALTO (fluxo expresso):** um único botão **SALTO** dentro da tela ÓRBITA
  troca o conteúdo do console para um índice denso de projetos com busca, filtro
  por área e **filtro por tecnologia com contagem**. É o caminho para
  recrutadores que só querem saber "o que você fez com React/D1/Supabase" — sem
  passar pelos planetas.
- Tags de tecnologia são canônicas e clicáveis: clicar em `React` em um card
  abre o Salto já filtrado por React.
- **Bilíngue:** o console, o conteúdo dos projetos, os textos dos planetas e o CV
  alternam entre português e inglês pelo controle `PT | EN` no rodapé da sidebar.
  O inglês é um overlay estático sobre os mesmos ids; o D1 continua servindo
  português e campos sem tradução caem para o original.

### Perspectivas por planeta

Projetos multiárea têm uma leitura própria em cada planeta. O mesmo SmartKitchen
aparece como **Product Designer** em DESIGN, **Frontend Engineer** em FRONT-END,
**Backend Engineer** em BACK-END e **Deploy & Infra** em INFRA. Papel, resumo,
destaques, desafio/impacto e stack mudam conforme a área selecionada.

As perspectivas ficam em `src/components/Planetary/data/perspectives.ts` e são
enviadas ao D1 na coluna `perspectives` (JSON por planeta). No Salto, quando um
filtro de área está ativo, as linhas usam a perspectiva daquela área.

- **Live:** https://agmikadev.github.io/
- **Repositório:** https://github.com/agmikadev/agmikadev.github.io
- **API (Cloudflare Worker):** https://star-system-portfolio-api.agmikadesign.workers.dev

## Stack

- React 19 + TypeScript + Rolldown-Vite
- Three.js + React Three Fiber + drei
- Tailwind CSS 4 + CSS tokens
- Cloudflare Worker + D1 (conteúdo e contador anônimo de visitas)
- GitHub Pages (SPA estática)

## Estrutura

```
src/
├── components/
│   ├── ConsoleShell.tsx        # Shell: header, stage, sidebar, footer
│   ├── ConsoleHeader/          # Apenas a linha CLI do console
│   ├── Projects/               # Card, linha, case, coleção e seletor cards/lista
│   ├── Cv/                     # CV imprimível: perfil, seleção, preview e CSS de impressão
│   ├── Salto/                  # Tela SALTO e navegação de tecnologia
│   ├── Planetary/
│   │   ├── data/               # Projetos, perspectivas, tecnologias, belt
│   │   ├── PlanetarySystem/    # Tela ÓRBITA + HUD de planeta
│   │   └── UI/                 # Tabs, Card primitives, símbolos
│   ├── SideStrip/              # Sidebar do console: perfil, stack, CV
│   ├── Onboarding/             # Cartão de primeira visita
│   └── styles/                 # ConsoleShell.css, Console.css
├── curriculo/                  # Referência do CV em PDF (não entra no bundle)
├── i18n/                      # Detecção de locale, provider e strings tipadas
├── lib/
│   ├── portfolio-api.ts       # Cliente do Worker com fallback estático
│   ├── mission-guards.ts      # Normalizadores do payload remoto
│   ├── use-escape-layer.ts    # Pilha ordenada de Escape
│   └── color-tokens.ts        # Leitor de tokens para SVG/Three.js
├── styles/
│   ├── tokens.css              # Primitivos, semânticos e layout/componente
│   └── globals.css             # Base + ponte @theme do Tailwind
└── main.tsx                    # Ponto de entrada

worker/                         # Cloudflare Worker + migrações D1
scripts/generate-d1-seed.ts     # Gera seed.sql a partir dos dados TypeScript
scripts/check-tokens.mjs        # Bloqueia dimensões cruas fora de tokens.css
tests/visual/                   # Playwright: layout, a11y, CV, navegação e SALTO
```

### Tokens

`src/styles/tokens.css` é a fonte de verdade. `globals.css` contém o
`@theme inline` que conecta os tokens ao Tailwind/shadcn. As dimensões de
layout usam `clamp()`/container queries: sidebar, sol, tech index do SALTO,
mídia dos cards e colunas das linhas. Breakpoints documentados:

```text
mobile:       48rem / 768px
console:      60rem / 960px
salto-tech:  56.25rem / 900px
project-row: 50rem / 800px
project-grid: 40rem / 640px
view-toggle: 40rem / 640px
```

### Hierarquia de classes

O console usa BEM: `console__*` para o shell, `orbit__*` para a tela
planetária, `planet-hud__*` para o dashboard do planeta, `planet-core__*` para o
índice de stack ancorado na coluna esquerda do HUD, `salto__*` para o
índice, `project-collection__*` para a coleção, `project-card__*`/`project-row__*`/`project-case__*`
para os layouts de projeto, `cv-*` para o documento imprimível e `screen-action__*` para os
controles dentro da tela. O estado fica em `data-screen="orbit|salto"`, `data-variant="planet|belt"`,
`data-perspective="..."`, `data-view="cards|list|case"` e `aria-pressed` nos filtros.

As duas telas compartilham o mesmo seletor `view-toggle`, com **cards como
padrão**; a escolha vale para SALTO e HUD e persiste em `localStorage`. O card e
a linha vivem em `src/components/Projects` e são renderizados por
`ProjectCollection`, para que as duas telas nunca divirjam. "VER CASE COMPLETO"
renderiza `ProjectCase` na área inteira de resultados (o header de contagem e o
seletor saem de cena), com o conteúdo em duas colunas no desktop/landscape e uma
no mobile em pé. A grade de cards também para em **duas colunas** no desktop;
no mobile fica uma em pé e duas deitado.

### CV imprimível

`BAIXAR CV`, na sidebar, abre o `CvPreview` em tema claro (A4, com foto). O
`cvProfile` guarda contato, resumo, experiências, formação, idiomas e skills;
os projetos são buscados no clique com `loadMissions({ force: true })` (D1, com
fallback estático) e selecionados por amplitude full stack + recência, com uma
vaga reservada para nicho e uma lista compacta de "outros projetos". O preview
é um portal fora do console; `window.print()` abre o diálogo do navegador para
"Salvar como PDF" e o CSS de impressão esconde a aplicação. Não existe mais um
`public/resume.pdf` estático.

O SALTO não é um modal: ele é renderizado dentro de `.console__screen`, no
mesmo frame do sistema planetário. O header do console contém **apenas a linha
CLI**; os controles de tela (`SALTO`, `← ÓRBITA`, `← SISTEMA`) ficam dentro do
painel, no bloco compartilhado `screen-action`. A sidebar/footer permanecem
visíveis.

## Rodando

Requisitos: Node 22+ (veja `.nvmrc`), npm e, para os testes, o navegador do
Playwright.

```bash
npm install
npx playwright install
npm run dev
```

Localmente o Playwright usa o Microsoft Edge instalado; no CI ele instala o
Chromium.

Build de produção:

```bash
npm run build
npm run preview
```

## Qualidade

Guardrails locais e no CI:

```bash
npm run lint            # ESLint (TS/React)
npm run format:check    # Prettier
npm run lint:css        # Stylelint
npm run check:tokens    # impede dimensões e cores cruas fora de tokens.css
npm run check:techs     # exige categoria para toda tecnologia canônica
npm run check:en        # exige inglês para missões, planetas e ferramentas
npm run typecheck       # tsc -b (app, scripts, testes)
npm test                # Vitest: lógica pura
npm run test:visual     # Playwright: layout, a11y, CV, i18n, navegação e SALTO
```

Os testes de layout rodam em 1440, 1280, 1024 e 768 e validam overflow,
sidebar/sol, colunas do SALTO e o HUD do planeta. A suíte de acessibilidade
cobre teclado (Tab/Enter/Space/Escape), restauração de foco no HUD e no SALTO,
dispensa do onboarding e `prefers-reduced-motion` (órbita estática vs. animada).
A regressão visual compara apenas a tela SALTO (1440 e 768), mascarando o
contador de visitas. Localmente o Playwright usa o Microsoft Edge instalado
(`channel: msedge`); os baselines são `win32` e ficam em
`tests/visual/salto.spec.ts-snapshots/`.

Para atualizar os baselines depois de uma mudança visual intencional:

```bash
npm run test:visual:update
```

O CI (`.github/workflows/ci.yml`, chamado pelo `deploy.yml`) roda lint, Prettier,
Stylelint, tokens, taxonomia de tecnologias, checagem do inglês, typecheck (app e
Worker), checagem do seed e Vitest antes de rodar o Playwright contra o build de
produção. A comparação de
pixels fica local (`@pixel`) porque os snapshots dependem do sistema operacional.

## Conteúdo

Os dados estáticos ficam em:

- `src/components/Planetary/data/MissionData.ts` — projetos por área
- `src/components/Planetary/data/BeltData.ts` — ferramentas e proficiência da camada de IA
- `src/components/Planetary/data/PlanetaryData.ts` — áreas, stack e proficiência
- `src/components/Planetary/data/technologies.ts` — taxonomia canônica de tecnologias, aliases e categorias
- `src/components/Planetary/data/perspectives.ts` — leitura por planeta de cada projeto multiárea
- `src/components/Planetary/data/content.en.ts` — overlay em inglês de projetos, perspectivas, planetas e ferramentas

O frontend busca o conteúdo no D1 e usa esses arquivos como fallback. Para
atualizar o banco:

```bash
npm run d1:seed:generate
cd worker
npm run db:seed:remote
```

## Cloudflare D1

O Worker e as migrações estão em `worker/`. Consulte
[`worker/README.md`](./worker/README.md) para endpoints, free tier e comandos.

Resumo:

```bash
cd worker
npm install
npm run db:migrate:remote
npm run db:seed:remote
npm run deploy
```

O contador de visitas é anônimo, sem cookies, e aparece no rodapé do side strip.
O `POST /v1/visits` grava uma linha por sessão; o `GET /v1/stats` retorna o total.

## Deploy

O deploy do frontend é feito pelo GitHub Actions em push para `main`
(`.github/workflows/deploy.yml`), somente depois dos guardrails de lint,
tokens e layout. O build usa o Worker padrão definido em
`src/lib/portfolio-api.ts`; para apontar para outro Worker, defina a variável
`VITE_PORTFOLIO_API_URL` (local) ou a repository variable `PORTFOLIO_API_URL`
(GitHub Actions).

## Links dos projetos

- [SmartKitchen](https://smartkitchen-ui.vercel.app)
- [Hellz](https://hellzguild.vercel.app)
- [FootScout](https://footscout.vercel.app)
- [UIMaga](https://ui-maga.vercel.app)
