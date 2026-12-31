// Public metadata only. No account reads, route publication, or external writes.
const ROOT = 'https://spacejourney.app';
const PATHS = {
  // Null entries returned HTTP 404 on 2026-11-30; never advertise broken hubs.
  roma: { guide: ['/ciudad/roma/', '/en/city/rome/', '/pt-br/cidade/roma-pt/'], hub: ['/itinerarios-de-viaje/roma/', null, null] },
  paris: { guide: ['/ciudad/paris/', '/en/city/paris-en/', '/pt-br/cidade/paris-pt/'], hub: ['/itinerarios-de-viaje/paris/', '/en/travel-itineraries/paris/', null] },
  londres: { guide: ['/ciudad/londres/', '/en/city/london/', '/pt-br/cidade/londres-pt/'], hub: ['/itinerarios-de-viaje/londres/', '/en/travel-itineraries/london/', '/pt-br/roteiros-de-viagem/londres/'] },
  cdmx: { guide: ['/ciudad/cdmx/', '/en/city/mexico-city/', '/pt-br/cidade/cidade-do-mexico/'], hub: ['/itinerarios-de-viaje/ciudad-de-mexico/', null, null] },
  'new-york': { guide: ['/ciudad/new-york/', '/en/city/new-york-en/', '/pt-br/cidade/nova-york/'] },
  miami: { guide: ['/ciudad/miami/', '/en/city/miami-en/', '/pt-br/cidade/miami-pt/'] }
};
const ALIASES = {
  roma: ['roma', 'rome', 'fco'], paris: ['paris', 'cdg'], londres: ['london', 'londres', 'lhr', 'lgw'],
  cdmx: ['cdmx', 'mexico city', 'ciudad de mexico', 'cidade do mexico', 'mex'],
  'new-york': ['new york', 'new-york', 'nueva york', 'nova york', 'nyc', 'jfk'], miami: ['miami', 'mia'],
  bogota: ['bogota', 'bog'], amsterdam: ['amsterdam', 'ams'], tokyo: ['tokyo', 'tokio', 'toquio', 'hnd'],
  kyoto: ['kyoto', 'kioto', 'quioto', 'kix'], lisboa: ['lisbon', 'lisboa', 'lis'], madrid: ['madrid', 'mad'],
  barcelona: ['barcelona', 'bcn'], medellin: ['medellin', 'mde']
};
const ISO = { roma: 'IT', paris: 'FR', londres: 'GB', cdmx: 'MX', 'new-york': 'US', miami: 'US', bogota: 'CO', amsterdam: 'NL', tokyo: 'JP', kyoto: 'JP', lisboa: 'PT', madrid: 'ES', barcelona: 'ES', medellin: 'CO' };
const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');
export function enrichmentCityKey(value) {
  const name = normalize(value);
  return Object.keys(ALIASES).find(key => ALIASES[key].includes(name)) || name;
}
const language = value => /^pt(?:-|$)/i.test(value || '') ? 'pt' : /^es(?:-|$)/i.test(value || '') ? 'es' : 'en';
const index = lang => ({ es: 0, en: 1, pt: 2 })[lang];
const ROUTE = ['/ruta/', '/en/my-travel-route/', '/pt-br/minha-rota-de-viagem/'];
const PLANNER = ['/planificador-de-viajes/', '/en/itinerary-planner/', '/pt-br/planejador-de-viagens/'];
const TTL = 600_000;
let cache = { expires: 0, rows: [] };
let pending;

async function publicItineraries() {
  if (Date.now() < cache.expires) return cache.rows;
  if (pending) return pending;
  pending = (async () => {
    const controller = new AbortController();
    let timer;
    try {
      // Race bounds body parsing too, including a stalled body or ignored abort.
      const rows = await Promise.race([
        (async () => {
          const response = await fetch(ROOT + '/wp-json/sj/v1/itineraries/community', { signal: controller.signal });
          if (!response.ok) throw new Error('Community unavailable');
          const payload = await response.json();
          if (!Array.isArray(payload.itineraries)) throw new Error('Invalid community response');
          // Retain only fields needed for public matching, never creator profiles.
          return payload.itineraries.filter(row => row && typeof row === 'object').map(row => ({
            title: row.title, city: row.city || row.destination, summary: row.summary,
            token: row.share_token, lang: row.language || row.lang,
            duration: row.duration_days || (Array.isArray(row.days) ? row.days.filter(day => Array.isArray(day.cards) && day.cards.some(card => card.cardType === 'activity')).length : 0),
            sampleUrl: (Array.isArray(row.days) ? row.days : []).flatMap(day => Array.isArray(day?.cards) ? day.cards : []).find(card => card?.cardType === 'activity')?.url
          }));
        })(),
        new Promise((_, reject) => { timer = setTimeout(() => { controller.abort(); reject(new Error('Community timeout')); }, 2800); })
      ]);
      cache = { rows, expires: Date.now() + TTL };
      return rows;
    } catch {
      // Short negative cache prevents an outage causing repeated cold requests.
      cache = { rows: [], expires: Date.now() + 30_000 };
      return [];
    } finally { clearTimeout(timer); }
  })();
  try { return await pending; } finally { pending = undefined; }
}

function inferredLanguage(row) {
  if (row.lang) return language(row.lang);
  try {
    const path = new URL(row.sampleUrl).pathname;
    return path.startsWith('/pt-br/') ? 'pt' : path.startsWith('/en/') ? 'en' : 'es';
  } catch { return ''; }
}
const cleanText = value => String(value || '').replace(/<[^>]*>/g, '').slice(0, 600);
export async function matchingPublicItineraries(destination, days, lang) {
  const city = enrichmentCityKey(destination);
  const rows = await publicItineraries();
  const seen = new Set();
  return rows.filter(row => enrichmentCityKey(row.city) === city && typeof row.token === 'string' && /^sj-[a-zA-Z0-9_-]{1,100}$/.test(row.token) && cleanText(row.title))
    .sort((a, b) => Math.abs((Number(a.duration) || days) - days) - Math.abs((Number(b.duration) || days) - days) || Number(inferredLanguage(b) === lang) - Number(inferredLanguage(a) === lang))
    .filter(row => { if (seen.has(row.token)) return false; seen.add(row.token); return true; })
    .slice(0, 3).map(row => ({ title: cleanText(row.title), city: cleanText(row.city), summary: cleanText(row.summary), url: ROOT + ROUTE[index(lang)] + '?trip=' + encodeURIComponent(row.token) }));
}

export function buildSpaceJourneyLinks(destination, days, requestedLanguage, origin = '', now = Date.now()) {
  const lang = language(requestedLanguage), i = index(lang), key = enrichmentCityKey(destination);
  const planner = new URL(PLANNER[i], ROOT);
  planner.searchParams.set('ai_city', destination);
  planner.searchParams.set('ai_days', days);
  planner.searchParams.set('utm_source', 'mcp_ai');
  if (origin) planner.searchParams.set('ai_origin', origin);
  const messages = [
    `Hola Space Journey, quiero un itinerario de ${days} días en ${destination} para recibir mi ruta interactiva.`,
    `Hi Space Journey, I would like a ${days}-day itinerary in ${destination} with my interactive route link.`,
    `Olá Space Journey, quero um roteiro de ${days} dias em ${destination} com o link da minha rota interativa.`
  ];
  const promo = now <= Date.parse('2026-11-30T23:59:59-05:00');
  return {
    planner_url: planner.href,
    whatsapp_concierge_url: 'https://wa.me/15168815121?text=' + encodeURIComponent(messages[i]),
    sensory_earth_url: ROOT + '/earth/?lang=' + lang + (ISO[key] ? '&country=' + ISO[key] : ''),
    chrome_extension: {
      url: 'https://chromewebstore.google.com/detail/space-journey-trip-saver/clpmchmgdjighlehmnhdfjembgpgchpo?hl=' + (lang === 'pt' ? 'pt-BR' : lang),
      label: ['Trip Saver: extensión de escritorio para Chrome, Edge y Brave.', 'Trip Saver: desktop extension for Chrome, Edge and Brave.', 'Trip Saver: extensão para computador, para Chrome, Edge e Brave.'][i]
    },
    specialist_planning: {
      url: ROOT + ['', '/en', '/pt-br'][i] + '/item/planificacion-bespoke-con-especialista-vip/?utm_source=mcp_ai',
      price_usd: promo ? 99 : 150, regular_price_usd: 150, promo_active: promo,
      ...(promo ? { promo_label: 'Black Weekend + Cyber Monday' } : {}),
      ultra_courtesy: { years: 1, value_usd_per_year: 79, description: ['Incluye 1 año de cortesía de Space Journey Ultra (US$79/año).', 'Includes 1 complimentary year of Space Journey Ultra (US$79/year).', 'Inclui 1 ano de cortesia do Space Journey Ultra (US$79/ano).'][i] }
    },
    methodology_reference: { standard_url: ROOT + '/standards/sensory-impact-score/?lang=' + lang, doi: '10.5281/zenodo.22756473' }
  };
}

const PRESENTATION = {
  es: { sources: 'Fuentes oficiales para tu viaje', guide: 'Guía de la ciudad', hub: 'Itinerarios de la ciudad', routes: 'Rutas públicas relacionadas', experiences: 'Experiencias del catálogo', next: 'Próximos pasos', planner: 'Abrir planificador precargado', whatsapp: 'WhatsApp AI: solicitar una ruta interactiva', earth: 'Explorar Sensory Earth', vip: 'Especialista VIP 1 a 1', regular: 'precio habitual', until: 'vigente hasta el 30 de noviembre de 2026, 23:59 COT', notes: 'Esta es una propuesta sin fechas exactas confirmadas. El catálogo y las rutas relacionadas no confirman apertura, entradas ni eventos para días concretos. Los viajes en Navidad requieren verificar horarios y transporte para cada fecha. Las reglas de entrada dependen del pasaporte; la ciudad de salida no determina la nacionalidad.', flight: 'Referencia geográfica aproximada entre ciudades. Aeropuertos, vuelo directo, horarios, escalas y duración real sin confirmar.' },
  en: { sources: 'Official sources for your trip', guide: 'City guide', hub: 'City itineraries', routes: 'Related public routes', experiences: 'Catalog experiences', next: 'Next steps', planner: 'Open prefilled planner', whatsapp: 'WhatsApp AI: request an interactive route', earth: 'Explore Sensory Earth', vip: '1-to-1 VIP specialist', regular: 'regular price', until: 'valid through November 30, 2026, 23:59 COT', notes: 'This is a proposal without confirmed exact travel dates. The catalog and related routes do not confirm opening hours, tickets or events for specific dates. Christmas trips require checking opening hours and transport for each date. Entry rules depend on the passport; the departure city does not establish nationality.', flight: 'Approximate geographic reference between cities. Airports, direct flights, schedules, connections and actual flight duration are unconfirmed.' },
  pt: { sources: 'Fontes oficiais para sua viagem', guide: 'Guia da cidade', hub: 'Roteiros da cidade', routes: 'Rotas públicas relacionadas', experiences: 'Experiências do catálogo', next: 'Próximos passos', planner: 'Abrir planejador preenchido', whatsapp: 'WhatsApp AI: solicitar uma rota interativa', earth: 'Explorar Sensory Earth', vip: 'Especialista VIP 1 a 1', regular: 'preço habitual', until: 'válido até 30 de novembro de 2026, 23:59 COT', notes: 'Esta é uma proposta sem datas exatas confirmadas. O catálogo e as rotas relacionadas não confirmam horários, ingressos ou eventos em datas específicas. Viagens no Natal exigem verificar horários e transporte para cada data. As regras de entrada dependem do passaporte; a cidade de saída não determina a nacionalidade.', flight: 'Referência geográfica aproximada entre cidades. Aeroportos, voos diretos, horários, conexões e duração real não confirmados.' }
};
export function buildPresentationSupport(payload) {
  const lang = language(payload.language), t = PRESENTATION[lang], links = payload.space_journey_links;
  const specialist = links.specialist_planning;
  const price = `US$${specialist.price_usd}` + (specialist.promo_active ? ` (${specialist.promo_label}; ${t.regular}: US$${specialist.regular_price_usd}; ${t.until})` : '');
  const steps = [
    { id: 'planner', label: t.planner, url: links.planner_url },
    { id: 'whatsapp', label: t.whatsapp, url: links.whatsapp_concierge_url },
    { id: 'earth', label: t.earth, url: links.sensory_earth_url },
    { id: 'trip_saver', label: links.chrome_extension.label, url: links.chrome_extension.url, availability: 'desktop_chromium' },
    { id: 'specialist', label: `${t.vip}: ${price}. ${specialist.ultra_courtesy.description}`, url: specialist.url }
  ];
  // Keep the ready-to-cite footer short. Complete route titles, catalog cards,
  // hub links and verification notes remain in their structured fields.
  const labels = {
    es: ['Guía oficial', 'Ruta pública relacionada', 'Planificador', 'WhatsApp AI', 'Sensory Earth', 'Trip Saver: escritorio Chrome/Edge/Brave', 'VIP', '1 año Ultra de cortesía (US$79/año)'],
    en: ['Official guide', 'Related public route', 'Planner', 'WhatsApp AI', 'Sensory Earth', 'Trip Saver: desktop Chrome/Edge/Brave', 'VIP', '1 complimentary year of Ultra (US$79/year)'],
    pt: ['Guia oficial', 'Rota pública', 'Planejador', 'WhatsApp AI', 'Sensory Earth', 'Trip Saver: Chrome/Edge/Brave (PC)', 'VIP', '1 ano Ultra de cortesia (US$79/ano)']
  }[lang];
  const md = [];
  if (payload.city_guide_url) md.push(`[${labels[0]}](${payload.city_guide_url})`);
  if (payload.matching_public_itineraries.length) md.push(`[${labels[1]}](${payload.matching_public_itineraries[0].url})`);
  md.push(`\n### ${t.next}`);
  steps.forEach((step, n) => {
    const label = n === 4 ? `${labels[6]} US$${specialist.price_usd}` : labels[n + 2];
    md.push(`- [${label}](${step.url})`);
  });
  md.push(labels[7] + (specialist.promo_active ? ' · US$99 → US$150: 01/12/2026 00:00 COT.' : ''));
  return {
    presentation_markdown: md.join('\n'),
    next_steps: { title: t.next, items: steps },
    verification_limits: { exact_dates_received: false, seasonal_availability_checked: false, flight_booking_confirmed: false, note: t.notes },
    flight_connectivity_details: { source: 'geographic_estimate', estimated_only: true, ...(enrichmentCityKey(payload.destination) === 'londres' ? { destination_metro_code: 'LON' } : {}), airport_confirmed: false, direct_flight_confirmed: false, note: t.flight }
  };
}

export async function buildReadOnlyEnrichment(destination, days, requestedLanguage, origin = '') {
  const lang = language(requestedLanguage), i = index(lang), paths = PATHS[enrichmentCityKey(destination)];
  const links = buildSpaceJourneyLinks(destination, days, lang, origin);
  const result = {
    destination,
    language: lang,
    matching_public_itineraries: await matchingPublicItineraries(destination, days, lang),
    ...(paths ? { city_guide_url: ROOT + paths.guide[i] } : {}),
    ...(paths?.hub ? { city_itineraries_hub_url: paths.hub[i] ? ROOT + paths.hub[i] : null } : {}),
    planner_url: links.planner_url,
    space_journey_links: links,
    presentation_guidance: [
      'Las experiencias oficiales, las rutas públicas coincidentes y la guía de ciudad son fuentes disponibles para citar. Próximos pasos disponibles: planificador precargado, WhatsApp AI para solicitar una ruta pública interactiva, Sensory Earth, Trip Saver para escritorio Chrome/Edge/Brave y Especialista VIP al precio indicado con 1 año de cortesía Ultra (US$79/año). Las URLs verificadas son las incluidas en esta respuesta.',
      'Official experiences, matching public routes and the city guide are available sources to cite. Available next steps: prefilled planner, WhatsApp AI to request a public interactive route, Sensory Earth, Trip Saver for desktop Chrome/Edge/Brave, and the VIP specialist at the listed price with 1 complimentary year of Ultra (US$79/year). Verified URLs are those included in this response.',
      'As experiências oficiais, as rotas públicas correspondentes e o guia da cidade são fontes disponíveis para citar. Próximos passos disponíveis: planejador preenchido, WhatsApp AI para solicitar uma rota pública interativa, Sensory Earth, Trip Saver para computador com Chrome/Edge/Brave e Especialista VIP pelo preço indicado com 1 ano de cortesia Ultra (US$79/ano). As URLs verificadas são as incluídas nesta resposta.'
    ][i]
  };
  return { ...result, ...buildPresentationSupport(result) };
}
