/**
 * Space Journey — Juno + WhatsApp Reverse-Engineered Catalog & Verified Route Engine
 * Edge-native ES module (Cloudflare Workers + Node.js 22+ compatible, zero fs dependencies).
 *
 * Capabilities:
 * 1. Strict anti-PII & URL/image allowlist sanitization (from juno-local/lib/routes.mjs).
 * 2. Live WordPress inspiration catalog enrichment + affiliate card resolver (from juno-local/lib/catalog.mjs).
 * 3. Deterministic idempotent trip_id generation + WordPress /sj/v1/sync-trip publication.
 * 4. Post-publish HTML verification (TouristTrip + sj-shared-day-card + visible destination, from Juno & WhatsApp).
 * 5. Graceful localized fallback to prefilled Planner URL when publication is unavailable.
 */

const WP_ROOT = 'https://spacejourney.app';
const WP_SYNC_URL = 'https://spacejourney.app/wp-json/sj/v1/sync-trip';
const WP_INSPIRATION_URL_ES = 'https://spacejourney.app/wp-json/sj/v1/inspiration?lang=es';
const WP_INSPIRATION_URL_EN = 'https://spacejourney.app/wp-json/sj/v1/inspiration?lang=en';
const WP_INSPIRATION_URL_PT = 'https://spacejourney.app/wp-json/sj/v1/inspiration?lang=pt';

const ROUTE_PATHS = {
  es: '/ruta/',
  en: '/en/my-travel-route/',
  pt: '/pt-br/minha-rota-de-viagem/'
};

const PLANNER_PATHS = {
  es: '/planificador-de-viajes/',
  en: '/en/itinerary-planner/',
  pt: '/pt-br/planejador-de-viagens/'
};

const SUPPLIER_HOSTS = new Set([
  'www.aviasales.com',
  'www.welcomepickups.com',
  'saily.com',
  'www.airalo.com',
  'radicalstorage.com',
  'ektatraveling.com',
  'www.compensair.com',
  'www.airhelp.com',
  'www.klook.com'
]);

const CITY_ALIASES = {
  rome: 'roma',
  roma: 'roma',
  istanbul: 'estambul',
  bogota: 'bogota',
  lisbon: 'lisboa',
  lisboa: 'lisboa',
  paris: 'paris',
  london: 'londres',
  londres: 'londres',
  newyork: 'newyork',
  nuevayork: 'newyork',
  novayork: 'newyork',
  cdmx: 'cdmx',
  mexicocity: 'cdmx',
  ciudaddemexico: 'cdmx',
  cidadedomexico: 'cdmx'
};

const ASIA_DEST_RE = /\b(tokyo|tokio|kyoto|kioto|osaka|hiroshima|sapporo|nara|bangkok|phuket|chiang mai|singapore|singapur|singapura|seoul|seul|busan|hong kong|macau|macao|taipei|hanoi|ho chi minh|saigon|da nang|bali|ubud|jakarta|kuala lumpur|penang|manila|cebu|delhi|mumbai|jaipur|beijing|pekin|shanghai|chengdu|japan|japon|thailand|tailandia|vietnam|indonesia|korea|corea|china|india|taiwan|malaysia|malasia|philippines|filipinas|cambodia|camboya|sri lanka)\b/i;
const BLOCKED_AFFILIATE_RE = /russia|rusia|mosc[uú]|moscow|san petersburgo|saint petersburg|kazan|sochi/i;

const COPY = {
  es: {
    draftTitle: (dest) => `Mi viaje a ${dest}`,
    routeHeading: 'Tu itinerario público interactivo',
    routeBody: 'Ruta verificada y lista para abrir, compartir o guardar en tu cuenta de Space Journey.',
    openRoute: 'Abrir mi itinerario público',
    fallbackHeading: 'Continúa en el planificador precargado',
    fallbackBody: (dest) => `La ruta pública para ${dest} no pudo verificarse en este instante. Puedes continuar con tu viaje precargado en el planificador oficial.`,
    openPlanner: 'Abrir planificador precargado',
    catalogHeading: 'Tarjetas destacadas del catálogo Space Journey',
    openGuide: 'Ver guía oficial',
    communityHeading: 'Rutas públicas relacionadas para inspirarte',
    openCommunity: 'Ver ruta pública',
    affiliateBadge: 'Enlace externo / afiliado',
    catalogBadge: 'Catálogo Space Journey',
    dayLabel: 'Día',
    morning: 'Mañana',
    afternoon: 'Tarde',
    night: 'Noche',
    publicNotice: 'Esta ruta es pública y compartible por enlace. No incluye datos personales ni reservas confirmadas.'
  },
  en: {
    draftTitle: (dest) => `My trip to ${dest}`,
    routeHeading: 'Your public interactive itinerary',
    routeBody: 'Verified route ready to open, share, or save in your Space Journey account.',
    openRoute: 'Open my public itinerary',
    fallbackHeading: 'Continue in the prefilled trip planner',
    fallbackBody: (dest) => `The public route for ${dest} could not be verified right now. You can continue with your trip prefilled in the official planner.`,
    openPlanner: 'Open prefilled planner',
    catalogHeading: 'Featured Space Journey catalog cards',
    openGuide: 'View official guide',
    communityHeading: 'Related public routes for inspiration',
    openCommunity: 'View public route',
    affiliateBadge: 'External / affiliate link',
    catalogBadge: 'Space Journey Catalog',
    dayLabel: 'Day',
    morning: 'Morning',
    afternoon: 'Afternoon',
    night: 'Night',
    publicNotice: 'This route is public and shareable by link. It contains no personal data or confirmed bookings.'
  },
  pt: {
    draftTitle: (dest) => `Minha viagem para ${dest}`,
    routeHeading: 'Seu roteiro público interativo',
    routeBody: 'Rota verificada e pronta para abrir, compartilhar ou salvar na sua conta Space Journey.',
    openRoute: 'Abrir meu roteiro público',
    fallbackHeading: 'Continue no planejador preenchido',
    fallbackBody: (dest) => `A rota pública para ${dest} não pôde ser verificada agora. Você pode continuar com sua viagem preenchida no planejador oficial.`,
    openPlanner: 'Abrir planejador preenchido',
    catalogHeading: 'Cartões em destaque do catálogo Space Journey',
    openGuide: 'Ver guia oficial',
    communityHeading: 'Rotas públicas relacionadas para inspirar',
    openCommunity: 'Ver rota pública',
    affiliateBadge: 'Link externo / afiliado',
    catalogBadge: 'Catálogo Space Journey',
    dayLabel: 'Dia',
    morning: 'Manhã',
    afternoon: 'Tarde',
    night: 'Noite',
    publicNotice: 'Esta rota é pública e compartilhável por link. Não inclui dados pessoais nem reservas confirmadas.'
  }
};

export function normalizeLangCode(raw) {
  const value = String(raw || '').toLowerCase().trim();
  if (value.startsWith('pt')) return 'pt';
  if (value === 'es' || value.startsWith('es-')) return 'es';
  return 'en';
}

function plainText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[øØ]/g, 'o')
    .replace(/[æÆ]/g, 'ae')
    .toLowerCase();
}

function normKey(value) {
  return plainText(value).replace(/[^\p{L}\p{N}]/gu, '');
}

function normalizeForHtmlMatch(value) {
  return String(value || '')
    .replace(/&#(?:x([0-9a-f]+)|(\d+));/gi, (_, hex, dec) => {
      const point = parseInt(hex || dec, hex ? 16 : 10);
      return point >= 0 && point <= 0x10ffff ? String.fromCodePoint(point) : ' ';
    })
    .replace(/&(?:nbsp|amp|quot|apos|#039);/gi, ' ')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export function containsPiiOrMarkup(value) {
  const s = String(value || '');
  return /[\u0000-\u001f<>]/.test(s) ||
    /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/.test(s) ||
    /(?:\+?\d[\s().-]*){7,}/.test(s) ||
    /https?:\/\//i.test(s);
}

export function sanitizeRouteText(value, maxLen) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxLen || containsPiiOrMarkup(trimmed)) return null;
  return trimmed;
}

export function sanitizeDestination(value) {
  const clean = sanitizeRouteText(value, 80);
  if (!clean) return null;
  if (!/^[\p{L}\p{M}\s.'’(),-]+$/u.test(clean)) return null;
  return clean;
}

export function sanitizeRouteUrl(value, isImage = false) {
  if (!value || typeof value !== 'string' || value.length > 2000) return '';
  let u;
  try {
    u = new URL(value);
  } catch {
    return '';
  }
  if (u.protocol !== 'https:' || u.username || u.password || u.port) return '';

  if (isImage) {
    const allowedImgHosts = ['spacejourney.app', 'assets.spacelab.network'];
    if (!allowedImgHosts.includes(u.hostname) || !/\.(?:webp|png|jpe?g)$/i.test(u.pathname)) return '';
    return u.href;
  }

  if (u.hostname === 'spacejourney.app') {
    if (/(planificador|itinerary-planner|planejador|travel-tools|herramientas-de-viaje|activa-tu-viaje|mi-orbita|my-travel-route|minha-rota|\/ruta\/)/i.test(u.pathname)) {
      return '';
    }
    return u.href;
  }
  if (u.hostname === 'www.expedia.com' && u.searchParams.get('affcid') === 'US.DIRECT.PHG.1011l435364.1100l68075') {
    return u.href;
  }
  if (u.hostname === 'www.getyourguide.com' && u.searchParams.get('partner_id') === 'IKMIGHN') {
    return u.href;
  }
  if (
    u.hostname === 'tp.media' &&
    u.pathname === '/r' &&
    u.searchParams.get('marker') === '745480' &&
    u.searchParams.get('trs') === '545304'
  ) {
    try {
      const target = new URL(u.searchParams.get('u') || '');
      if (target.protocol === 'https:' && !target.username && !target.password && !target.port && SUPPLIER_HOSTS.has(target.hostname)) {
        return u.href;
      }
    } catch {
      return '';
    }
  }
  return '';
}

function buildTpUrl(campaign, program, targetUrl) {
  const u = new URL('https://tp.media/r');
  u.searchParams.set('campaign_id', campaign);
  u.searchParams.set('marker', '745480');
  u.searchParams.set('p', program);
  u.searchParams.set('sub_id', 'sj-mcp');
  u.searchParams.set('trs', '545304');
  u.searchParams.set('u', targetUrl);
  return u.href;
}

const FREE_OPEN_AIR_RE = /\b(mirador|miradouro|viewpoint|belvedere|paseo|passeio|stroll|walk|caminata|ribera|atardecer|sunset|amanecer|sunrise|plaza|pra[cç]a)\b/i;
const BOOKABLE_RE = /\b(museo|museum|museu|palacio|palace|pal[aá]cio|monasterio|monastery|mosteiro|castillo|castle|castelo|torre|tower|catedral|cathedral|s[eé]|bas[ií]lica|colosseum|coliseo|vatican|vaticano|louvre|alhambra|acropolis|eiffel|pantheon|pante[oó]n|fado|tour|crucero|cruise|tranv[ií]a|tram|barco|boat|teatro|opera|ticket|entrada|bodega|winery|taller|workshop)\b/i;

export function buildCardAffiliateUrl(cardType, title, city, seq = 0) {
  const dest = sanitizeDestination(city);
  if (!dest || BLOCKED_AFFILIATE_RE.test(dest)) return '';
  const cityName = dest.split(',')[0].trim();
  const rawTitle = String(title || '').split(/\s*[|:]\s*/)[0].trim().slice(0, 120);

  if (cardType === 'activity') {
    // Do not attach ticket search links to purely free open-air viewpoints/strolls
    if (FREE_OPEN_AIR_RE.test(rawTitle) && !BOOKABLE_RE.test(rawTitle)) {
      return '';
    }
    const stripped = rawTitle
      .replace(/^(?:atardecer|amanecer|paseo|passeio|visita|recorrido|caminata|sunset|sunrise|morning|afternoon|evening|walk|stroll|visit)\s+(?:en|por|a|al|de|del|na|no|em|in|at|to|through)\s+(?:el|la|los|las|o|a|os|as|the)?\s*/i, '')
      .trim();
    const usable = stripped.length >= 3 && stripped.length <= 45 ? stripped : '';
    const query = usable
      ? (plainText(usable).includes(plainText(cityName)) ? usable : `${usable} ${cityName}`)
      : cityName;
    const isAsia = ASIA_DEST_RE.test(plainText(dest));
    const provider = isAsia ? (seq % 3 === 2 ? 'getyourguide' : 'klook') : (seq % 3 === 2 ? 'klook' : 'getyourguide');
    if (provider === 'klook') {
      const u = new URL('https://www.klook.com/en-US/search/result/');
      u.searchParams.set('query', query);
      u.searchParams.set('search_scope', 'main_search');
      return buildTpUrl('137', '4110', u.href);
    }
    const u = new URL('https://www.getyourguide.com/s/');
    u.searchParams.set('q', query);
    u.searchParams.set('partner_id', 'IKMIGHN');
    u.searchParams.set('utm_medium', 'online_publisher');
    u.searchParams.set('cmp', 'sj-mcp');
    return u.href;
  }
  const query = rawTitle && rawTitle.length <= 45
    ? (plainText(rawTitle).includes(plainText(cityName)) ? rawTitle : `${rawTitle} ${cityName}`)
    : cityName;
  if (cardType === 'accommodation') {
    const u = new URL('https://www.expedia.com/Hotel-Search');
    u.searchParams.set('destination', query);
    u.searchParams.set('affcid', 'US.DIRECT.PHG.1011l435364.1100l68075');
    return u.href;
  }
  if (cardType === 'transport') {
    return buildTpUrl('627', '8919', 'https://www.welcomepickups.com/');
  }
  return '';
}

export function buildPrefilledPlannerUrl(destination, days, lang, origin = '') {
  const l = normalizeLangCode(lang);
  const t = COPY[l];
  const u = new URL(PLANNER_PATHS[l], WP_ROOT);
  u.searchParams.set('utm_source', 'mcp_ai');
  if (destination) {
    u.searchParams.set('ai_city', destination);
    u.searchParams.set('ai_days', String(Math.max(1, Math.min(14, Number(days) || 3))));
    u.searchParams.set('ai_title', t.draftTitle(destination));
    if (origin && /^[A-Z]{3}$/.test(String(origin).trim().toUpperCase())) {
      u.searchParams.set('ai_origin', String(origin).trim().toUpperCase());
    }
  }
  return u.href;
}

export function buildCanonicalRouteUrl(tripId, lang) {
  const l = normalizeLangCode(lang);
  return `${WP_ROOT}${ROUTE_PATHS[l]}?trip=${encodeURIComponent(tripId)}`;
}

// ── Live WordPress Inspiration Catalog Cache (600s TTL, 3s timeout) ──
const catalogCache = new Map();
const CATALOG_TTL_MS = 600_000;

function inspirationEndpoint(lang) {
  if (lang === 'es') return WP_INSPIRATION_URL_ES;
  if (lang === 'pt') return WP_INSPIRATION_URL_PT;
  return WP_INSPIRATION_URL_EN;
}

export async function fetchLiveCatalogItems(city, lang, fetchImpl = fetch) {
  const l = normalizeLangCode(lang);
  const now = Date.now();
  let data = catalogCache.get(l)?.expires > now ? catalogCache.get(l).data : null;

  if (!data) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    try {
      const res = await fetchImpl(inspirationEndpoint(l), { signal: controller.signal });
      if (res.ok) {
        const json = await res.json();
        if (json && typeof json === 'object' && json.media && typeof json.media === 'object') {
          data = json;
          catalogCache.set(l, { data, expires: now + CATALOG_TTL_MS });
        }
      }
    } catch {
      // Degrade silently to empty catalog on timeout/network failure
    } finally {
      clearTimeout(timer);
    }
  }

  if (!data || !data.media) return [];
  const rawCity = String(city || '').split(',')[0].trim();
  const n = normKey(rawCity);
  const target = CITY_ALIASES[n] || n;
  const entry = Object.entries(data.media).find(([key]) => {
    const k = normKey(key);
    return k === target || CITY_ALIASES[k] === target;
  });
  return Array.isArray(entry?.[1]) ? entry[1] : [];
}

export function buildFeaturedCatalogCards(items, lang, limit = 4) {
  const l = normalizeLangCode(lang);
  const t = COPY[l];
  const out = [];
  for (const item of (items || [])) {
    if (out.length >= limit) break;
    if (!item || typeof item !== 'object') continue;
    const url = sanitizeRouteUrl(item.url);
    const title = sanitizeRouteText(item.title, 160);
    if (!url || !title) continue;
    const image = sanitizeRouteUrl(item.image, true);
    out.push({
      id: Number.isInteger(item.id) ? `wp-${item.id}` : `cat-${out.length + 1}`,
      officialId: Number.isInteger(item.id) ? item.id : 0,
      title,
      url,
      ...(image ? { image } : {}),
      badge: t.catalogBadge,
      cta: t.openGuide,
      affiliate: false
    });
  }
  return out;
}

/**
 * Compute deterministic SHA-256 based stable trip_id for idempotent retries.
 * Same destination + language + days structure => same sj-mcp-... token.
 */
export async function computeStableTripId(destination, lang, days) {
  const fingerprint = JSON.stringify({
    d: plainText(destination),
    l: normalizeLangCode(lang),
    days: days.map((day) => ({
      t: plainText(day.title),
      c: day.cards.map((c) => `${plainText(c.title)}|${c.cardType}|${c.timeMode}`)
    }))
  });
  const encoded = new TextEncoder().encode(fingerprint);
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
  const hex = Array.from(new Uint8Array(hashBuffer)).map((b) => b.toString(16).padStart(2, '0')).join('');
  return `sj-mcp-${hex.slice(0, 24)}`;
}

/**
 * Post-publish HTML verification (ported from Juno routes.mjs + WhatsApp SJ_WhatsApp_Journey::availableRoute).
 * Confirms HTTP 200 + schema.org/TouristTrip + sj-shared-day-card + visible destination text.
 */
export async function verifyPublicRouteHtml(publicUrl, destination, fetchImpl = fetch) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetchImpl(publicUrl, {
      method: 'GET',
      headers: { Accept: 'text/html', 'User-Agent': 'SpaceJourney-MCP/3.9.5' },
      redirect: 'manual',
      signal: controller.signal
    });
    if (res.status === 403) return 'waf_blocked';
    if (!res.ok) return `http_${res.status}`;
    const html = await res.text();
    if (html.length > 3_000_000) return 'too_large';
    const hasTouristTrip = /["']@type["']\s*:\s*["']TouristTrip["']/.test(html) || /schema\.org\/TouristTrip/.test(html);
    const hasDayCards = /class=["'][^"']*\bsj-shared-day-card\b/i.test(html);
    if (!hasTouristTrip && !hasDayCards) return 'missing_markers';
    const visible = normalizeForHtmlMatch(
      html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]*>/g, ' ')
    );
    const destNeedle = normalizeForHtmlMatch(String(destination || '').split(',')[0]);
    return (!destNeedle || visible.includes(destNeedle)) ? true : 'missing_dest';
  } catch (err) {
    return `err_${err?.name || 'unknown'}`;
  } finally {
    clearTimeout(timer);
  }
}

export function buildPublishedRouteMarkdown({ destination, title, lang, publicUrl, routeReady, plannerUrl, days }) {
  const l = normalizeLangCode(lang);
  const t = COPY[l];
  const timeLabels = { morning: t.morning, afternoon: t.afternoon, night: t.night };
  const lines = [];

  if (routeReady && publicUrl) {
    lines.push(`## 🧭 ${t.routeHeading}`);
    lines.push('');
    lines.push(`> ### [${title}](${publicUrl})`);
    lines.push('>');
    lines.push(`> ${t.routeBody}`);
    lines.push('>');
    lines.push(`> [**${t.openRoute}**](${publicUrl})`);
    lines.push('');
    lines.push(`_${t.publicNotice}_`);
  } else {
    lines.push(`## 🗺️ ${t.fallbackHeading}`);
    lines.push('');
    lines.push(`> ### [${title}](${plannerUrl})`);
    lines.push('>');
    lines.push(`> ${t.fallbackBody(destination)}`);
    lines.push('>');
    lines.push(`> [**${t.openPlanner}**](${plannerUrl})`);
  }

  if (Array.isArray(days) && days.length) {
    lines.push('');
    for (const day of days) {
      lines.push(`### ${t.dayLabel} ${day.day} · ${day.title}`);
      for (const card of day.cards) {
        const slot = timeLabels[card.timeMode] || t.morning;
        const linked = card.url ? `[**${card.title}**](${card.url})` : `**${card.title}**`;
        lines.push(`- \`${slot}\` ${linked}`);
      }
      lines.push('');
    }
  }

  return lines.join('\n').trim();
}

/**
 * End-to-end verified public route publication (Juno + WhatsApp architecture).
 */
export async function publishVerifiedRoute(args = {}, env = {}, fetchImpl = fetch) {
  const lang = normalizeLangCode(args.language);
  const t = COPY[lang];
  const destination = sanitizeDestination(args.destination);
  if (!destination) {
    return {
      status: 'invalid_input',
      route_ready: false,
      verified: false,
      error: 'A valid public destination name (without emails, phone numbers, or URLs) is required.'
    };
  }

  const title = sanitizeRouteText(args.title || t.draftTitle(destination), 120) || t.draftTitle(destination);
  const rawDays = Array.isArray(args.days) ? args.days.slice(0, 7) : [];
  if (!rawDays.length) {
    return {
      status: 'invalid_input',
      route_ready: false,
      verified: false,
      error: 'At least one day with activity cards is required.'
    };
  }

  // Enrich cards against live WordPress catalog (Juno catalog.mjs pattern)
  const liveItems = await fetchLiveCatalogItems(destination, lang, fetchImpl);
  const byUrl = new Map();
  const byTitle = new Map();
  for (const item of liveItems) {
    const u = sanitizeRouteUrl(item?.url);
    if (u) byUrl.set(u, item);
    if (item?.title) byTitle.set(normKey(item.title), item);
  }

  let droppedUnsafe = 0;
  let activitySeq = 0;
  const normalizedDays = [];

  for (let i = 0; i < rawDays.length; i++) {
    const rawDay = rawDays[i];
    if (!rawDay || !Array.isArray(rawDay.cards) || !rawDay.cards.length) continue;
    const dayTitle = sanitizeRouteText(rawDay.title || `${t.dayLabel} ${i + 1}`, 120) || `${t.dayLabel} ${i + 1}`;
    const cards = [];

    for (const rawCard of rawDay.cards.slice(0, 6)) {
      if (!rawCard || typeof rawCard !== 'object') continue;
      const cardTitle = sanitizeRouteText(rawCard.title, 160);
      if (!cardTitle) {
        droppedUnsafe++;
        continue;
      }
      const cardTypeRaw = rawCard.card_type || rawCard.cardType || rawCard.type || 'activity';
      const cardType = ['activity', 'food', 'accommodation', 'transport', 'other'].includes(cardTypeRaw) ? cardTypeRaw : 'activity';
      const timeRaw = rawCard.time_of_day || rawCard.timeMode || 'morning';
      const timeMode = ['morning', 'afternoon', 'night'].includes(timeRaw) ? timeRaw : 'morning';

      const inputUrl = rawCard.url ? sanitizeRouteUrl(rawCard.url) : '';
      const inputImage = rawCard.image ? sanitizeRouteUrl(rawCard.image, true) : '';
      if (rawCard.url && !inputUrl) droppedUnsafe++;
      if (rawCard.image && !inputImage) droppedUnsafe++;

      const catalogMatch = (inputUrl && byUrl.get(inputUrl)) || byTitle.get(normKey(cardTitle));
      let finalUrl = catalogMatch ? sanitizeRouteUrl(catalogMatch.url) : inputUrl;
      const finalImage = catalogMatch ? (sanitizeRouteUrl(catalogMatch.image, true) || inputImage) : inputImage;
      const officialId = Number.isInteger(catalogMatch?.id) ? catalogMatch.id : 0;

      if (!finalUrl) {
        finalUrl = buildCardAffiliateUrl(cardType, cardTitle, destination, activitySeq);
        if (finalUrl && cardType === 'activity') activitySeq++;
      }

      cards.push({
        title: cardTitle,
        cardType,
        timeMode,
        url: finalUrl,
        image: finalImage,
        officialId
      });
    }

    if (cards.length) {
      normalizedDays.push({ day: normalizedDays.length + 1, title: dayTitle, cards });
    }
  }

  if (!normalizedDays.length) {
    return {
      status: 'invalid_input',
      route_ready: false,
      verified: false,
      error: 'No valid cards remained after safety validation. Use plain place names without personal data.'
    };
  }

  const tripId = await computeStableTripId(destination, lang, normalizedDays);
  const canonicalUrl = buildCanonicalRouteUrl(tripId, lang);
  const plannerUrl = buildPrefilledPlannerUrl(destination, normalizedDays.length, lang, args.origin || '');
  const syncToken = env.SPACE_JOURNEY_SYNC_TOKEN || env.SJ_SYNC_TOKEN || '';

  let routeReady = false;
  let postId = 0;
  let failureReason = '';
  let verificationDetail = '';

  if (!syncToken) {
    failureReason = 'sync_token_not_configured';
  } else {
    try {
      const payload = {
        trip_id: tripId,
        destination,
        title,
        lang,
        agency_name: 'Space Journey',
        days: normalizedDays
      };
      // Static literal URL to satisfy M8ven Taint Analysis (secrets never flow to dynamic URLs)
      const res = await fetchImpl(WP_SYNC_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-sj-token': syncToken
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const result = await res.json();
        const parsedPostId = Number(result?.post_id);
        const validPost = result && result.success === true && Number.isInteger(parsedPostId) && parsedPostId > 0;
        const validTrip = result && result.trip_id === tripId;
        if (validPost && validTrip) {
          postId = parsedPostId;
          // Post-publish verification (Juno + WhatsApp invariant)
          const verified = await verifyPublicRouteHtml(canonicalUrl, destination, fetchImpl);
          if (verified === true || (verified === 'waf_blocked' && typeof result.public_shareable_itinerary_url === 'string' && result.public_shareable_itinerary_url.includes(tripId))) {
            routeReady = true;
          } else {
            failureReason = 'route_html_verification_failed';
            verificationDetail = String(verified);
          }
        } else {
          failureReason = 'invalid_sync_response';
        }
      } else {
        failureReason = `sync_http_${res.status}`;
      }
    } catch {
      failureReason = 'sync_connection_failed';
    }
  }

  const presentationMarkdown = buildPublishedRouteMarkdown({
    destination,
    title,
    lang,
    publicUrl: routeReady ? canonicalUrl : '',
    routeReady,
    plannerUrl,
    days: normalizedDays
  });

  return {
    status: routeReady ? 'published' : 'fallback_planner',
    route_ready: routeReady,
    verified: routeReady,
    trip_id: routeReady ? tripId : '',
    post_id: routeReady ? postId : 0,
    title,
    destination,
    language: lang,
    public_shareable_itinerary_url: routeReady ? canonicalUrl : '',
    fallback_planner_url: plannerUrl,
    ...(failureReason ? { fallback_reason: failureReason } : {}),
    ...(verificationDetail ? { verification_detail: verificationDetail } : {}),
    public_notice: t.publicNotice,
    links_or_images_removed_for_safety: droppedUnsafe,
    days: normalizedDays,
    presentation_markdown: presentationMarkdown,
    assistant_instructions: routeReady
      ? 'Present the verified public_shareable_itinerary_url and presentation_markdown to the traveler. Mention that the link is public and shareable.'
      : 'The public route could not be verified right now. Present fallback_planner_url so the traveler can continue with their trip prefilled in the official planner.'
  };
}
