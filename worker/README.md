# Portfolio API — Cloudflare Worker + D1

API pública e somente leitura para os projetos do portfólio, mais um contador
anônimo de visitas. O frontend mantém o arquivo estático como fallback, então o
site continua funcionando se o Worker estiver indisponível.

## Free tier

- **D1:** 5 GB de armazenamento, 5 milhões de leituras/dia e 100 mil escritas/dia.
- **Workers:** 100 mil requisições/dia.
- O contador grava uma linha por sessão de navegador, sem cookies.

## Banco

```bash
cd worker
npm install

# local
npm run db:migrate:local
npm run db:seed:local
npm run dev

# remoto
npm run db:migrate:remote
npm run db:seed:remote
npm run deploy
```

O `seed.sql` é gerado a partir da fonte TypeScript. As tecnologias passam pelo
canonicalizador (`src/components/Planetary/data/technologies.ts`), então o D1
guarda nomes únicos como `React`, `Next.js` e `Cloudflare D1`. Projetos
multiárea também carregam `perspectives`, um JSON por planeta com papel,
resumo, destaques e stack específicos daquela área:

```bash
# na raiz do projeto
npm run d1:seed:generate
```

## Endpoints

| Método | Rota                              | Descrição                    |
| ------ | --------------------------------- | ---------------------------- |
| GET    | `/health`                         | Health check                 |
| GET    | `/v1/missions`                    | Todos os projetos (planetas) |
| GET    | `/v1/missions?planet=interactron` | Filtra por área/planeta      |
| GET    | `/v1/missions?belt=1`             | Relatórios do cinturão de IA |
| GET    | `/v1/missions/:id`                | Um projeto                   |
| POST   | `/v1/visits`                      | Registra uma sessão anônima  |
| GET    | `/v1/stats`                       | Total de visitas e projetos  |

O `POST /v1/visits` aceita:

```json
{ "path": "/", "referrer": "https://example.com" }
```

## CORS

`ALLOWED_ORIGINS` em `wrangler.toml` é uma lista separada por vírgulas. Por
padrão: `https://agmikadev.github.io`, `https://angelomikaa.github.io`,
`http://localhost:5173`, `http://127.0.0.1:5173`, `http://localhost:4173` e
`http://127.0.0.1:4173` (Vite local e preview).

## Atualizar conteúdo

1. Edite `src/components/Planetary/data/MissionData.ts` e/ou `BeltData.ts`.
2. Rode `npm run d1:seed:generate` na raiz.
3. Rode `npm run d1:seed:check` na raiz para confirmar que o `seed.sql` commitado está atualizado.
4. Atualize `DATA_VERSION` em `src/lib/portfolio-api.ts` para invalidar o cache do navegador/borda.
5. Rode `npm run db:seed:remote` em `worker/`.
6. O GET tem cache de 60 s no navegador e 300 s na borda; mudanças aparecem em
   até ~5 minutos. Para ver na hora, use `?v=...` ou limpe o cache.

## Deploying the visit counter change

1. `npm --prefix worker run db:migrate:remote` (creates `visit_counter`, seeded from existing rows)
2. `npm --prefix worker run deploy`

Deploying the code before the migration leaves `/v1/visits` returning 500 until
the migration runs. `GET /v1/stats` reads the same counter row.

## Segurança

- Não há escrita pública de conteúdo: o D1 só é alterado por `seed.sql`.
- O contador aceita somente `path`, `referrer` e `user-agent` truncados.
- CORS é restrito às origens configuradas.
- Segredos não ficam no repositório.
