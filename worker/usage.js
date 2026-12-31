import { enrichmentCityKey } from './readonly-enrichment.js';

// Schema v1: only enumerated categories leave the isolate. No raw inputs, IDs or headers.
const tools = new Map([
  ['plan_contemplative_journey', 'plan'], ['discover_secret_haven', 'haven'],
  ['generate_booking_card', 'booking'], ['explore_sensory_earth', 'earth'],
  ['publish_itinerary_route', 'publish'], ['open_brisa_panel', 'brisa']
]);
const places = new Set('roma paris londres cdmx new-york miami bogota amsterdam tokyo kyoto lisboa madrid barcelona medellin'.split(' '));
const platforms = new Map([
  ['chatgpt','ChatGPT'],['chatgpt-mcp','ChatGPT'],['chatgpt-user','ChatGPT'],
  ['claude','Claude'],['claude-ai','Claude'],['claude-desktop','Claude'],['claude-code','Claude Code'],
  ['codex','Codex'],['codex-mcp-client','Codex'],['codex_cli_rs','Codex']
]);
function source(name) {
  if (typeof name !== 'string') return 'unknown';
  return platforms.get(name.slice(0,80).toLowerCase().trim().split(/[ /]/)[0]) || 'unknown';
}
function place(value) {
  if (typeof value !== 'string' || !value.trim()) return 'unspecified';
  const key = value.length <= 64 ? enrichmentCityKey(value) : '';
  return places.has(key) ? key : 'other';
}

export function recordUsage(env, request, v2, body, state, started, result, ctx) {
  try {
    const db = env?.SJ_MCP_USAGE;
    if (!db || !ctx?.waitUntil) return;
    const h = request.headers;
    if (h.get('Sec-GPC') === '1' || h.get('DNT') === '1') return;
    const {method, params, id} = body;
    const kind = method === 'initialize' ? 'init' : method === 'tools/list' ? 'list' : 'call';
    const ua = h.get('user-agent') || '';
    const client = kind === 'init' ? params?.clientInfo?.name : undefined;
    const traffic = h.get('X-SJ-Test') === '1' ? 'test'
      : /^(curl|postmanruntime|insomnia|python-requests|uptimerobot|mcp-inspector|sj-smoke|checkly|healthcheck)\b/i.test(ua)
        || (typeof client === 'string' && /inspector|smoke|healthcheck/i.test(client)) ? 'probe' : 'unverified';
    const declared = source(client);
    const platform = declared === 'unknown' ? source(ua) : declared;
    const tool = kind === 'call' ? tools.get(params?.name) || 'unknown' : '-';
    const args = params?.arguments;
    const status = result?.status;
    let outcome = state;
    if (state === 'ok' && ['out_of_scope','invalid_input','fallback_planner','published'].includes(status)) outcome = status;
    if (state === 'ok' && result?.isError === true) outcome = 'failed';
    if (id == null && state === 'ok') outcome = 'missing_id';
    const valid = kind === 'call' && ['ok','published','fallback_planner'].includes(outcome);
    const city = valid ? place(tool === 'haven' ? args?.city : args?.destination ?? args?.city) : '-';
    const coverage = valid && tool === 'plan'
      ? (['curated','uncurated_destination'].includes(result?.curation_status) ? result.curation_status : '-') : '-';
    const lang = valid && typeof args?.language === 'string' ? args.language.toLowerCase().split(/[-_]/)[0] : '';
    const ms = Math.max(0, Date.now() - started);
    const bucket = ms < 250 ? 'fast' : ms < 1000 ? 'normal' : ms < 3000 ? 'slow' : '3s+';
    const hour = new Date(started - 5 * 3600000).toISOString().slice(0,13);
    const query = db.prepare(
      'INSERT INTO mcp_usage (hour,phase,tool,platform,city,outcome,coverage,version,lang,latency,traffic) VALUES (?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT DO UPDATE SET n=n+1'
    ).bind(hour,kind,tool,platform,city,outcome,coverage,
      v2 ? 'v2' : 'v1', ['es','en','pt'].includes(lang) ? lang : '-',bucket,traffic);
    ctx.waitUntil(query.run().catch(() => console.warn('sj_usage_write_failed')));
  } catch {
    // Analytics is optional and must never affect the MCP response.
  }
}
