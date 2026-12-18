# Resultados do teste A/B e das gravações de sessão

Este documento junta os dados do teste A/B do destaque (`LaunchHero`) e das gravações de sessão. Os dados vêm do
PostHog (flag e conversão) e do Contentsquare, o antigo Hotjar (heatmaps e replays). O que foi testado e como foi
implementado está no [README](../README.md#teste-ab-posthog).

**Resumo:** a instrumentação funciona de ponta a ponta. O PostHog sorteia a variante, registra a exposição e o
clique em "Ver detalhes". O Contentsquare recebe a variante (`hero_image_variant`) e separa heatmaps e gravações
por ela. Com o tráfego que o site teve, **nenhuma variante venceu**, e a diferença entre elas está dentro do acaso.

## Duas fontes de tráfego

O site recebeu dois tipos de visita, e os números aparecem separados:

| | Período (horário de Brasília) | O que é |
|---|---|---|
| **Real** | 12/12 18h09 → 18/12 10h17 | Pessoas abrindo o site, incluindo as minhas próprias visitas de teste. |
| **Simulado** | 17/12 20h48 → 21h23 | Testes de carga com Chrome real via Playwright (20, 50, 100 e 200 pessoas simultâneas, com rolagem, mouse e cliques). Os detalhes estão nos relatórios do repositório da API. |

As visitas simuladas entram com `?utm_source=simulacao&utm_medium=teste`, então dá para filtrá-las nas duas
ferramentas. Elas servem para **mostrar que a coleta funciona**: flag, evento, heatmap e replay com volume. Não
servem como evidência de qual variante é melhor, porque o clique de cada persona segue um roteiro.

Em todos os números, só conta o site no ar (`spacex-launches-web-alpha.vercel.app`). O `localhost` fica de fora.

## PostHog: exposição e conversão

Conversão é o visitante exposto à flag `hero-image` que clicou em "Ver detalhes" no destaque (evento
`hero_details_clicked`) depois da exposição. A variante de cada visitante é a primeira que ele recebeu.

### O experimento no PostHog

A página do experimento "Foto no destaque", em 18/12. Ela soma o tráfego real e o simulado, porque o experimento não
filtra a origem das visitas.

![Experimento hero-image no PostHog](analytics/posthog-experimento.jpg)

| Variante | Expostos | Conversão | Chance de ser a melhor | Significativo |
|---|---|---|---|---|
| `control` (com foto) | 185 | 14,59% (27) | — | — |
| `test` (sem foto) | 205 | 15,12% (31) | 55,7% | Não |

São 390 exposições no total, com 47,4% em `control` e 52,6% em `test`. A análise do PostHog é bayesiana, com 95% de
credibilidade. A variante `test` tem 55,7% de chance de ser a melhor, quase o mesmo que tirar cara ou coroa. O
intervalo de credibilidade da diferença vai de −45,7% a +53,0%, ou seja, inclui o zero com muita folga.

Esses números são iguais à soma das duas tabelas abaixo (9 + 176 = 185 e 14 + 191 = 205 expostos, 1 + 26 = 27 e
1 + 30 = 31 conversões). Isso confirma que o script e o PostHog contam do mesmo jeito.

### Tráfego real

| Variante | Expostos | Clicaram | Taxa | Sessões | Pageviews |
|---|---|---|---|---|---|
| `control` (com foto) | 9 | 1 | 11,1% | 10 | 18 |
| `test` (sem foto) | 14 | 1 | 7,1% | 14 | 28 |

Teste z de duas proporções: z = −0,33, **p = 0,74**.

### Tráfego simulado

| Variante | Expostos | Clicaram | Taxa | Sessões | Pageviews |
|---|---|---|---|---|---|
| `control` (com foto) | 176 | 26 | 14,8% | 176 | 660 |
| `test` (sem foto) | 191 | 30 | 15,7% | 191 | 743 |

Teste z: z = 0,25, p = 0,80. O sorteio ficou equilibrado (176 contra 191, perto dos 50/50 configurados), e todos
os cliques foram na página Próximos (`kind = upcoming`).

### Como ler

- **Não dá para dizer que uma variante é melhor.** No tráfego real, a diferença é de 1 clique contra 1 clique. Um
  p-valor de 0,74 quer dizer que uma diferença desse tamanho aparece por acaso na maioria das vezes.
- **Quanto tráfego seria preciso.** Com uma taxa base em torno de 15%, detectar uma melhora de 5 pontos (de 15% para
  20%), com 95% de confiança e 80% de poder, pede cerca de **900 visitantes por variante**.
- O teste z (frequentista, calculado pelo script) e a análise bayesiana do PostHog chegam à mesma conclusão: não há
  diferença detectável entre as variantes.

Os relatórios completos estão em [`analytics/posthog-report-real.txt`](analytics/posthog-report-real.txt) e
[`analytics/posthog-report-simulado.txt`](analytics/posthog-report-simulado.txt).

### Como gerar de novo

O script consulta a API do PostHog (HogQL). Ele precisa de uma chave pessoal com o escopo `query:read`
(`POSTHOG_PERSONAL_API_KEY`) e do número do projeto (`POSTHOG_PROJECT_ID`) no `.env`, como no `.env.example`.

```bash
node --env-file=.env scripts/posthog-report.mjs                          # tráfego real (padrão)
REPORT_TRAFFIC=simulado node --env-file=.env scripts/posthog-report.mjs  # só as visitas simuladas
REPORT_TRAFFIC=todos node --env-file=.env scripts/posthog-report.mjs     # tudo
```

## Contentsquare: heatmaps e gravações

### Como os dados foram separados

O app envia a variante ao Contentsquare como variável dinâmica (`hero_image_variant` = `control` ou `test`). No
Contentsquare foram criados segmentos com a condição *Dynamic variable* `hero_image_variant` **equals** a
variante, mais *Viewed page* com URL **contains** `spacex-launches-web-alpha.vercel.app` (para tirar o
`localhost`). O heatmap usa o modo **Compare**, com um segmento de cada lado.

Sessões no período de 12 a 17/12, com o tráfego real e o simulado juntos:

| Segmento | Sessões | Desktop | Celular |
|---|---|---|---|
| `control` | 48 | 32 | 16 |
| `test` | 62 | 41 | 21 |

O Contentsquare conta sessões, e o PostHog conta visitantes, por isso os números não batem um a um. Os dados do
Contentsquare também chegam com atraso: na tarde de 17/12 o segmento `test` tinha 21 sessões, e no dia seguinte já
tinha 62.

### Heatmap de cliques (desktop)

À esquerda `control`, à direita `test`. A métrica é *Click rate*: a porcentagem de pageviews com pelo menos um clique
na zona.

![Heatmap de cliques: control x test](analytics/heatmap-cliques.jpg)

| Zona | `control` | `test` |
|---|---|---|
| Cabeçalho | 14,1% | 17,9% |
| Destaque (bloco com o botão "Ver detalhes") | 3,85% | 5,26% |
| Lista de lançamentos (cards) | 10,3% | 11,6% |

As zonas foram desenhadas sobre o layout com foto. Na variante `test`, o texto do destaque ocupa o card todo, então
os cliques nele caem na zona da esquerda (onde ficaria a foto). Por isso a comparação do destaque é "bloco com o
botão" contra "bloco com o botão", e não zona por zona.

O que se vê é que as duas variantes têm o mesmo padrão: os cliques se concentram no cabeçalho (navegação entre
Próximos e Passados) e nos cards da lista, e o destaque recebe poucos cliques nas duas versões.

### Heatmap de rolagem (desktop)

Métrica *Exposure rate*: a porcentagem de pageviews em que a zona ficou visível na tela.

![Heatmap de rolagem: control x test](analytics/heatmap-rolagem.jpg)

Todas as zonas do destaque e da lista foram vistas em 100% das pageviews nas duas variantes. A página é curta, e o
destaque está sempre acima da dobra, com ou sem foto. Então o ganho esperado da variante `test` (o botão aparecer mais
alto) não muda nada no desktop, porque o botão já aparecia sem rolar. A hipótese faz mais sentido no celular, onde a
foto vem antes do texto.

### Gravações

O Contentsquare mascara textos ("aaaa") e imagens ("Hidden image") por padrão, por privacidade. Mesmo assim, dá para
ver a diferença de layout entre as variantes.

As duas telas abaixo são o primeiro segundo de cada gravação, no player do Contentsquare, com o mesmo tamanho de
janela. Cada uma foi aberta pelo segmento da sua variante (`hero_image_variant`).

**`control`**: visitante real, em 12/12 (Mac, 1680×1050). O bloco cinza "Hidden image" à esquerda é a foto do
lançamento.

![Gravação de uma sessão control](analytics/replay-control.jpg)

**`test`**: sessão simulada, em 17/12 (Windows, 1366×768, `utm_source=simulacao` na URL). O destaque ocupa a largura
toda, sem o bloco da foto.

![Gravação de uma sessão test](analytics/replay-test.jpg)

Das sessões reais, só 2 viraram gravação. O Contentsquare grava uma parte das sessões, e uma gravação pode levar até
72 horas para aparecer. Por isso as gravações estão aqui como ilustração, não como dado.

## Limitações

- **Amostra pequena.** O tráfego real somou 23 visitantes expostos, pouco para qualquer conclusão sobre a variante.
- **Tráfego interno.** As minhas visitas de teste estão no tráfego real e no simulado. Num experimento de verdade,
  elas seriam excluídas por IP ou por uma propriedade de pessoa interna.
- **Bloqueadores.** Navegadores com bloqueio de rastreamento (Brave, por exemplo) podem barrar o PostHog, o
  Contentsquare ou os dois. Isso explica parte da diferença entre as duas ferramentas.
- **Contentsquare em trial.** A conta está no período de teste, então o histórico pode deixar de estar disponível
  quando o trial acabar. Os prints desta pasta guardam o estado de 18/12/2026.

## Próximos passos se o teste continuasse

1. Deixar o experimento rodando até ter cerca de 900 visitantes por variante, ou definir antes um prazo e um efeito
   mínimo que valha a pena detectar.
2. Olhar o resultado separado por dispositivo. No celular, a foto empurra o botão para baixo, e é lá que a hipótese
   tem mais chance de aparecer.
3. Excluir o tráfego interno e o simulado direto na configuração do experimento no PostHog, para que a página do
   experimento mostre o mesmo número do relatório real.
