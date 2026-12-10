# spacex-launches-web

Frontend em React + TypeScript para os lançamentos da SpaceX. Consome a
[spacex-launches-api](../spacex-launches-api) (Launch Library 2 por trás).

Layout: **Opção B** (tema claro, cartões, resumo lateral no detalhe).

## Rodando

Suba a API primeiro (`npm run dev` na `spacex-launches-api`, porta 3333). Depois:

```bash
npm install
copy .env.example .env     # macOS/Linux: cp .env.example .env
npm run dev
```

O front sobe em `http://localhost:5173`. Em dev, toda chamada para `/api/*` passa pelo proxy do Vite até
`http://localhost:3333`, então a API não precisa de CORS.

| Script | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento (Vite) |
| `npm test` | Testes (Vitest + Testing Library, jsdom) |
| `npm run typecheck` | Checa os tipos |
| `npm run lint` | Lint (oxlint) |
| `npm run build` / `npm run preview` | Build de produção e preview |

## Stack

| Para | Biblioteca |
|---|---|
| Build e dev server | Vite |
| UI | React 19 + TypeScript (strict) |
| Rotas (`/` e `/launches/:id`) | React Router |
| Busca e cache dos dados da API | TanStack Query |
| Estilo | Tailwind CSS v4, com os tokens da Opção B em `src/index.css` |
| Fonte | Manrope (`@fontsource-variable/manrope`, sem depender do Google Fonts) |
| Testes | Vitest, Testing Library, jsdom |

## Variáveis de ambiente

| Variável | Padrão | Uso |
|---|---|---|
| `VITE_API_URL` | `/api` | URL base da API no navegador. Em produção, a URL pública da API. |
| `API_PROXY_TARGET` | `http://localhost:3333` | Só em dev: para onde o proxy manda `/api`. |
