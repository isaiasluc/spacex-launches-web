// Relatório do teste A/B "hero-image" a partir da API de consultas (HogQL) do PostHog.
//
// Uso (Node 20+):  node --env-file=.env scripts/posthog-report.mjs
//
// Precisa, no .env (não vão para o build, porque não começam com VITE_):
//   POSTHOG_PERSONAL_API_KEY  chave pessoal (phx_...) com o escopo "query:read"
//   POSTHOG_PROJECT_ID        número do projeto (aparece na URL do PostHog: /project/<ID>/...)
//   POSTHOG_API_HOST          opcional; padrão https://eu.posthog.com (projeto na região EU)
//   POSTHOG_SITE_HOST         opcional; padrão spacex-launches-web-alpha.vercel.app
//   REPORT_TRAFFIC            opcional: real (padrão), simulado ou todos
//
// Só conta eventos do site no ar (filtra pelo $host), para não misturar testes em localhost.
// As visitas simuladas (testes de carga com Playwright) entram com ?utm_source=simulacao:
// "real" tira quem teve qualquer evento assim, "simulado" fica só com elas.

const apiKey = process.env.POSTHOG_PERSONAL_API_KEY;
const projectId = process.env.POSTHOG_PROJECT_ID;
const apiHost = process.env.POSTHOG_API_HOST ?? 'https://eu.posthog.com';
const siteHost = process.env.POSTHOG_SITE_HOST ?? 'spacex-launches-web-alpha.vercel.app';

if (!apiKey || !projectId) {
  console.error('Faltam POSTHOG_PERSONAL_API_KEY e/ou POSTHOG_PROJECT_ID no .env.');
  process.exit(1);
}

const traffic = process.env.REPORT_TRAFFIC ?? 'real';
if (!['real', 'simulado', 'todos'].includes(traffic)) {
  console.error('REPORT_TRAFFIC deve ser real, simulado ou todos.');
  process.exit(1);
}

const FLAG = 'hero-image';
const simulated = `SELECT DISTINCT person_id FROM events WHERE properties.utm_source = 'simulacao'`;
const trafficFilter =
  traffic === 'real' ? `AND person_id NOT IN (${simulated})`
  : traffic === 'simulado' ? `AND person_id IN (${simulated})`
  : '';
const CONVERSION = 'hero_details_clicked';

async function hogql(query) {
  const res = await fetch(`${apiHost}/api/projects/${projectId}/query/`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: { kind: 'HogQLQuery', query } }),
  });
  if (!res.ok) throw new Error(`PostHog ${res.status}: ${await res.text()}`);
  const body = await res.json();
  return body.results.map((row) => Object.fromEntries(body.columns.map((c, i) => [c, row[i]])));
}

// Variante de cada pessoa = a primeira que ela recebeu (exposição pelo $feature_flag_called).
const exposed = `
  SELECT person_id,
         argMin(properties.$feature_flag_response, timestamp) AS variant,
         min(timestamp) AS first_seen
  FROM events
  WHERE event = '$feature_flag_called'
    AND properties.$feature_flag = '${FLAG}'
    AND properties.$host = '${siteHost}'
    AND properties.$feature_flag_response IN ('control', 'test')
    ${trafficFilter}
  GROUP BY person_id`;

const period = await hogql(`
  SELECT min(timestamp) AS inicio, max(timestamp) AS fim
  FROM events
  WHERE event = '$feature_flag_called' AND properties.$feature_flag = '${FLAG}'
    AND properties.$host = '${siteHost}'
    ${trafficFilter}`);

const funnel = await hogql(`
  SELECT e.variant AS variante,
         count() AS expostos,
         countIf(c.clicks > 0 AND c.last_click >= e.first_seen) AS converteram,
         round(100 * converteram / expostos, 2) AS taxa_pct
  FROM (${exposed}) AS e
  -- No ClickHouse, quem não casa no LEFT JOIN recebe valores padrão (0), não NULL:
  -- por isso a conversão é contada por clicks > 0, e não por "IS NOT NULL".
  LEFT JOIN (
    SELECT person_id, count() AS clicks, max(timestamp) AS last_click
    FROM events
    WHERE event = '${CONVERSION}' AND properties.$host = '${siteHost}'
    GROUP BY person_id
  ) AS c ON c.person_id = e.person_id
  GROUP BY variante
  ORDER BY variante`);

const clicks = await hogql(`
  SELECT e.variant AS variante, ev.properties.kind AS pagina, count() AS cliques
  FROM events AS ev
  INNER JOIN (${exposed}) AS e ON e.person_id = ev.person_id
  WHERE ev.event = '${CONVERSION}' AND ev.properties.$host = '${siteHost}'
  GROUP BY variante, pagina
  ORDER BY variante, pagina`);

const trafficRows = await hogql(`
  SELECT e.variant AS variante,
         count() AS pageviews,
         count(DISTINCT ev.$session_id) AS sessoes
  FROM events AS ev
  INNER JOIN (${exposed}) AS e ON e.person_id = ev.person_id
  WHERE ev.event = '$pageview' AND ev.properties.$host = '${siteHost}'
  GROUP BY variante
  ORDER BY variante`);

// Teste z de duas proporções (bicaudal), só como referência: com poucos visitantes o
// resultado não é conclusivo, e o próprio PostHog mostra a análise bayesiana do experimento.
function zTest(a, b) {
  const p1 = a.converteram / a.expostos;
  const p2 = b.converteram / b.expostos;
  const p = (a.converteram + b.converteram) / (a.expostos + b.expostos);
  const se = Math.sqrt(p * (1 - p) * (1 / a.expostos + 1 / b.expostos));
  if (!se) return null;
  const z = (p2 - p1) / se;
  const erf = (x) => {
    const t = 1 / (1 + 0.3275911 * Math.abs(x));
    const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return Math.sign(x) * y;
  };
  const pValue = 2 * (1 - 0.5 * (1 + erf(Math.abs(z) / Math.SQRT2)));
  return { z: +z.toFixed(3), p_valor: +pValue.toFixed(4) };
}

console.log(`Site: ${siteHost} | tráfego: ${traffic}`);
console.log('Período das exposições:');
console.table(period);
console.log('Funil exposto → hero_details_clicked, por variante:');
console.table(funnel);
console.log('Cliques em "Ver detalhes" por página (kind) e variante:');
console.table(clicks);
console.log('Tráfego dos expostos por variante:');
console.table(trafficRows);

const control = funnel.find((r) => r.variante === 'control');
const test = funnel.find((r) => r.variante === 'test');
if (control && test) {
  console.log('Teste z (test vs control):');
  console.table([zTest(control, test)]);
}
