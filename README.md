# spacex-launches-web

Frontend em React + TypeScript para os lançamentos da SpaceX. Consome a
[spacex-launches-api](https://github.com/isaiasluc/spacex-launches-api) (Launch Library 2 por trás).

**No ar:** https://spacex-launches-web-alpha.vercel.app (Vercel), com a API em https://spacex-launches-api-production.up.railway.app (Railway).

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
| Teste A/B (feature flag e eventos) | PostHog (`posthog-js` + `@posthog/react`) |
| Gravações de sessão e mapas de calor | Contentsquare (antigo Hotjar), pelo tag oficial |

**Modo escuro:** segue o tema do sistema (`prefers-color-scheme`) e o botão de sol/lua no cabeçalho alterna entre
claro e escuro; a escolha fica no `localStorage` e passa a valer sobre o sistema. Um script no `index.html` aplica o
tema antes da primeira pintura (sem piscar), e as cores são os mesmos tokens de `src/index.css` com outros valores
em `[data-theme='dark']`.

## Variáveis de ambiente

| Variável | Padrão | Uso |
|---|---|---|
| `VITE_API_URL` | `/api` | URL base da API no navegador. Em produção também fica `/api`: o `vercel.json` repassa para a API no Railway. |
| `API_PROXY_TARGET` | `http://localhost:3333` | Só em dev: para onde o proxy manda `/api`. |
| `VITE_POSTHOG_KEY` | vazio | Chave do projeto no PostHog (`phc_...`). Vazia: o PostHog não é iniciado e todos veem o control. |
| `VITE_POSTHOG_HOST` | `https://us.i.posthog.com` | Região do projeto no PostHog (`https://eu.i.posthog.com` para a Europa). |
| `VITE_CONTENTSQUARE_TAG_ID` | vazio | ID do tag do Contentsquare (final de `t.contentsquare.net/uxa/<ID>.js`). Vazio: o script não é carregado. |

## Teste A/B (PostHog)

**Resultados:** os números do PostHog, os heatmaps e as gravações do Contentsquare estão em
[docs/ANALYTICS.md](docs/ANALYTICS.md).

### O que está sendo testado

No destaque das páginas Próximos e Passados (o `LaunchHero`, primeiro card da página):

| Variante | O que o visitante vê |
|---|---|
| `control` (A) | O destaque como sempre foi: foto do lançamento ao lado das informações. |
| `test` (B) | O mesmo destaque sem a foto: só status, nome, data, contagem, local, órbita e "Ver detalhes". |

**Hipótese:** sem a foto, o destaque fica mais compacto e o botão "Ver detalhes" aparece mais alto na tela
(no celular, a foto vem antes do texto e empurra o botão para baixo). Isso deve aumentar os cliques em "Ver detalhes".

**Métrica (conversão):** o evento `hero_details_clicked`, disparado no clique em "Ver detalhes" do destaque.
No PostHog, a métrica é um funil "foi exposto ao experimento → `hero_details_clicked`", com o objetivo de aumentar.

### Por que esse teste

O desafio sugeria trocar uma cor ou mostrar/esconder uma imagem. Escolhi a imagem do destaque porque ela é a
decisão de produto com mais consequência na página:

- ocupa metade do card e é o elemento mais pesado para carregar;
- muda a posição do botão principal, principalmente no celular;
- dá uma pergunta clara para o teste responder, com uma métrica que já existe no fluxo (abrir o detalhe).

Se a variante sem foto ganhar, a página fica mais leve e o botão mais visível. Se perder, fica medido que a foto
ajuda o visitante a se interessar pelo lançamento, e ela continua.

### Como foi implementado

| Arquivo | Papel |
|---|---|
| `src/analytics/posthog.ts` | Inicia o PostHog uma vez, fora do React. Sem `VITE_POSTHOG_KEY`, não faz nada. |
| `src/main.tsx` | Envolve o app no `PostHogProvider`, que dá aos componentes acesso a flags e eventos. |
| `src/analytics/experiments.ts` | Chave da flag (`hero-image`), variantes e nome do evento de conversão, num lugar só. |
| `src/hooks/useHeroImageVariant.ts` | Lê a variante com `useFeatureFlagVariantKey`. Qualquer valor diferente de `test` vira `control`. |
| `src/pages/LaunchesPage/LaunchesPage.tsx` | Passa `showImage` para o destaque e registra `hero_details_clicked` no clique. |
| `src/components/organisms/LaunchHero/LaunchHero.tsx` | Recebe `showImage` e `onDetailsClick`. Não sabe que existe PostHog. |

Decisões:

- **O experimento fica na página, não no componente.** O `LaunchHero` só recebe `showImage` e `onDetailsClick`.
  Assim ele continua fácil de testar e, quando o teste acabar, basta remover o hook e fixar a versão vencedora.
- **Na dúvida, mostra o control.** Enquanto as flags carregam, sem chave do PostHog ou com uma resposta inesperada,
  o visitante vê a versão original. Ninguém vê uma versão que não existia, e o app funciona sem conta no PostHog.
- **A variante não vai no evento.** O PostHog sorteia a variante por visitante (mantém a mesma nas próximas visitas)
  e registra a exposição quando o hook lê a flag (`$feature_flag_called`). O clique é ligado à variante pelo visitante.
- **`kind` vai no evento** (`upcoming` ou `past`), para separar o resultado por página se precisar.

### Configuração no PostHog

1. Criar um projeto e copiar a Project API key para `VITE_POSTHOG_KEY` no `.env` (e a região em `VITE_POSTHOG_HOST`).
2. Em Experiments, criar o experimento com a feature flag `hero-image` e as variantes `control` e `test` (50/50).
3. Adicionar a métrica principal: Funnel com o evento `hero_details_clicked`, objetivo Increase.
4. Lançar o experimento.
5. Em **Edit exposure criteria**, trocar de Default para **Custom** com o evento `$feature_flag_called`
   (Multiple variant handling: Exclude). O padrão conta só `$experiment_exposure`, que o `posthog-js` envia apenas
   quando a flag responde como sorteio de experimento. Nesta flag ele envia `$feature_flag_called`, e com o
   padrão as exposições ficavam em 0.
6. Os resultados aparecem na página do experimento conforme os visitantes chegam (botão de refresh para recalcular).

Para ver uma variante específica no seu navegador, com `npm run dev` aberto, rode no console:

```js
(await import('/src/analytics/posthog.ts')).posthog.featureFlags.overrideFeatureFlags({ flags: { 'hero-image': 'test' } })
```

Para voltar ao sorteio normal, use `overrideFeatureFlags(false)`.

### Testes

- `useHeroImageVariant.test.ts`: `test` vira `test`; `control`, flag carregando, desligada ou valor inesperado viram `control`.
- `LaunchHero.test.tsx`: com e sem foto (inclusive no esqueleto de carregamento) e o aviso de clique em "Ver detalhes".
- `LaunchesPage.test.tsx`: com o PostHog simulado, cada variante mostra ou esconde a foto e o clique registra
  `hero_details_clicked` com `kind` e `launch_id`, nas duas páginas.

## Gravações de sessão (Contentsquare, antigo Hotjar)

Heatmaps e gravações separados por variante do teste A/B: [docs/ANALYTICS.md](docs/ANALYTICS.md#contentsquare-heatmaps-e-gravações).

O Hotjar passou a fazer parte da Contentsquare e não aceita mais contas novas: o cadastro grátis hoje é no
Contentsquare Free, que tem as mesmas gravações de sessão e mapas de calor. A integração segue o padrão do PostHog:
sem `VITE_CONTENTSQUARE_TAG_ID`, nada é carregado.

| Arquivo | Papel |
|---|---|
| `src/analytics/contentsquare.ts` | Injeta o tag uma vez (fora do React) e expõe o envio de pageview e de variável dinâmica. |
| `src/hooks/useContentsquarePageviews.ts` | No `PageLayout`: a cada troca de rota da SPA envia `trackPageview` (a primeira página o tag já conta sozinho). |
| `src/hooks/useHeroImageVariant.ts` | Quando o PostHog sorteia a variante, envia `hero_image_variant` (`control` ou `test`) como variável dinâmica. |

Decisões:

- **Pageview manual nas rotas.** Numa SPA a troca de página não recarrega o documento, então o tag não perceberia.
  O hook guarda o último caminho enviado para não contar duas vezes quando o StrictMode repete o efeito em dev.
- **Variante como variável dinâmica (`trackDynamicVariable`).** Vale para a sessão e vai na hora, sem esperar outra
  pageview. No Contentsquare dá para filtrar as gravações por `hero_image_variant` e ver como as pessoas usam cada
  versão do destaque.
- **Só a variante sorteada de fato.** Enquanto as flags carregam o hook devolve `control` provisório; esse valor não
  é enviado, senão quem caísse no `test` seria rotulado errado. Só quem chega ao destaque recebe a variável.
- O tag só coleta no domínio cadastrado no Contentsquare, então a validação é feita no site publicado.
  O plano grátis grava cerca de 5% das sessões; as pageviews chegam em todas.

## Deploy

- **Vercel**, configurada pelo `vercel.json`: build do Vite (`dist`), `/api/*` reescrito para a API no Railway
  (o navegador só fala com o domínio da Vercel, sem CORS, e `VITE_API_URL` fica no padrão `/api`) e as demais rotas
  caem no `index.html`, para `/past` e `/launches/:id` abrirem direto.
- Variáveis no painel da Vercel: `VITE_POSTHOG_KEY`, `VITE_POSTHOG_HOST` e `VITE_CONTENTSQUARE_TAG_ID`. Elas entram
  no build, então uma mudança só vale depois de um novo deploy.
