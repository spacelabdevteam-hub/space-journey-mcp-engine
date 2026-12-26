/**
 * Space Journey — Autonomous Public Itineraries Indexer (Schema v2.0.0)
 * Canonical source: https://spacejourney.app/wp-json/sj/v1/itineraries/open-index (via Cloudflare Edge relay)
 * Syncs to:
 *   - GitHub: spacelabdevteam-hub/space-journey-mcp-engine (data/)
 *   - Hugging Face: spacejourney/sensory-public-itineraries (data/public_itineraries.{jsonl,csv}, data/itineraries_manifest.json)
 * Zero external dependencies (Node.js 22+). Strictly strips PII and Day-0 logistics cards.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const SOURCE_URL = 'https://space-journey-engine.spacelab-mcp.workers.dev/open-data/itineraries';
const CANONICAL_SOURCE_ENDPOINT = 'https://spacejourney.app/wp-json/sj/v1/itineraries/open-index';
const SITE_ROOT = 'https://spacejourney.app';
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

const EXCLUDED_TEST_TOKENS = new Set([
  'sj-paris-3d',
  'sj-londres-3d',
  'sj-cdmx-3d',
  'sj-1a0c9447',
  'sj-92cce74b',
  'sj-6b83cf51',
  'sj-4abf6c3f',
  'sj-6327ccd9'
]);

const PLACEHOLDER_RE = /(templo o parque en |santuario de luz y belleza matutina|\ufffd)/i;

function cleanText(value, maxLen = 280) {
  return String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&#(?:x([0-9a-f]+)|(\d+));/gi, (_, hex, dec) => {
      const code = parseInt(hex || dec, hex ? 16 : 10);
      return code >= 32 && code <= 0x10ffff ? String.fromCodePoint(code) : ' ';
    })
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .replace(/[\u0000-\u001f\ufffd]/g, ' ')
    .replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g, '')
    .replace(/(?:\+?\d[\s().-]*){7,}/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function slugify(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'global';
}

function normalizeLang(raw) {
  const l = String(raw || '').toLowerCase().trim();
  if (l.startsWith('pt')) return 'pt';
  if (l === 'en' || l.startsWith('en-')) return 'en';
  return 'es';
}

function csvCell(value) {
  const s = value === null || value === undefined ? '' : String(value);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function deterministicRecordId(token) {
  const hash = crypto.createHash('sha256').update(token).digest('hex').slice(0, 12);
  return `sj-route-${hash}`;
}

async function main() {
  const res = await fetch(SOURCE_URL, {
    headers: { Accept: 'application/json', 'User-Agent': 'SpaceJourney-OpenIndex-Sync/2.0' }
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch open-index: HTTP ${res.status}`);
  }
  const payload = await res.json();
  const rawList = Array.isArray(payload?.itineraries) ? payload.itineraries : [];
  if (!rawList.length) {
    throw new Error('Open-index returned 0 itineraries; aborting to prevent destructive overwrite.');
  }

  const seenTokens = new Set();
  const records = [];

  for (const raw of rawList) {
    if (!raw || typeof raw !== 'object') continue;
    const token = String(raw.share_token || '').trim();
    if (!/^[a-zA-Z0-9_-]{3,100}$/.test(token) || seenTokens.has(token) || EXCLUDED_TEST_TOKENS.has(token)) continue;
    seenTokens.add(token);

    const rawTitle = String(raw.title || '');
    const rawBlob = rawTitle + ' ' + JSON.stringify(raw.days || []);
    if (PLACEHOLDER_RE.test(rawBlob)) continue;

    const primaryDestination = cleanText(raw.city || raw.destination, 80);
    const title = cleanText(raw.title || `Ruta ${primaryDestination}`, 160);
    if (!primaryDestination || !title) continue;

    const language = normalizeLang(raw.lang || raw.language);
    const sourceChannel = cleanText(raw.source || 'sync_trip', 40) || 'sync_trip';
    const rawDays = Array.isArray(raw.days) ? raw.days : [];

    // Exclude Day 0 preparations/logistics cards from curated itinerary stops
    const structuredDays = [];
    let totalStops = 0;
    for (const d of rawDays) {
      if (!d || typeof d !== 'object') continue;
      if (d.isPreparations === true || Number(d.day_number ?? d.day) === 0) continue;
      const cards = (Array.isArray(d.cards) ? d.cards : [])
        .filter((c) => c && typeof c === 'object')
        .map((c) => {
          const stopTitle = cleanText(c.title, 160);
          if (!stopTitle) return null;
          return {
            title: stopTitle,
            card_type: cleanText(c.cardType || c.card_type || 'activity', 30),
            time_mode: cleanText(c.timeMode || c.time_of_day || 'morning', 20),
            ...(typeof c.url === 'string' && /^https:\/\/spacejourney\.app\//.test(c.url) ? { guide_url: c.url } : {})
          };
        })
        .filter(Boolean);
      if (!cards.length) continue;
      totalStops += cards.length;
      structuredDays.push({
        day_number: structuredDays.length + 1,
        day_title: cleanText(d.title || `Day ${structuredDays.length + 1}`, 120),
        stops: cards
      });
    }

    const durationDays = Math.max(1, Math.min(14, structuredDays.length || 1));
    const isWpDefaultPlaceholder = Number(raw.sisScore) === 9.2 && Number(raw.avgDecibels) === 38;
    const sisScore = !isWpDefaultPlaceholder && raw.sisScore !== null && raw.sisScore !== undefined && Number.isFinite(Number(raw.sisScore)) && Number(raw.sisScore) > 0
      ? Number(raw.sisScore)
      : null;
    const avgDb = !isWpDefaultPlaceholder && raw.avgDecibels !== null && raw.avgDecibels !== undefined && Number.isFinite(Number(raw.avgDecibels)) && Number(raw.avgDecibels) > 0
      ? Number(raw.avgDecibels)
      : null;
    const topStopNames = structuredDays
      .flatMap((d) => d.stops.map((s) => s.title))
      .slice(0, 4)
      .join('; ');

    const narrative = cleanText(
      raw.summary ||
        (language === 'en'
          ? `Contemplative ${durationDays}-day itinerary in ${primaryDestination} with slow-immersion pacing.${topStopNames ? ` Includes stops such as ${topStopNames}.` : ''}`
          : language === 'pt'
            ? `Roteiro contemplativo de ${durationDays} dia(s) em ${primaryDestination} com ritmo humano.${topStopNames ? ` Inclui paradas como ${topStopNames}.` : ''}`
            : `Itinerario contemplativo de ${durationDays} día(s) en ${primaryDestination} con ritmo slow-immersion.${topStopNames ? ` Incluye paradas como ${topStopNames}.` : ''}`),
      500
    );

    const publicUrl = `${SITE_ROOT}${ROUTE_PATHS[language] || ROUTE_PATHS.es}?trip=${encodeURIComponent(token)}`;
    const plannerUrl = `${SITE_ROOT}${PLANNER_PATHS[language] || PLANNER_PATHS.es}`;

    records.push({
      record_id: deterministicRecordId(token),
      schema_org_type: 'TouristTrip',
      source_channel: sourceChannel,
      title,
      primary_destination: primaryDestination,
      destinations: [primaryDestination],
      is_multi_destination: false,
      city_slug: slugify(primaryDestination),
      language,
      duration_days: durationDays,
      total_curated_stops: totalStops,
      pacing_profile: 'slow-immersion',
      interests: ['contemplative-travel', 'slow-travel'],
      sis_score: sisScore,
      avg_acoustic_db: avgDb,
      narrative_overview: narrative,
      summary: narrative,
      public_itinerary_url: publicUrl,
      canonical_source_url: plannerUrl,
      stops: structuredDays
    });
  }

  // Deterministic sort by record_id so diffs only trigger on actual additions/updates
  records.sort((a, b) => a.record_id.localeCompare(b.record_id));
  fs.mkdirSync(DATA_DIR, { recursive: true });

  // 1. JSONL (Hugging Face primary dataset file)
  const jsonl = records.map((r) => JSON.stringify(r)).join('\n') + '\n';
  fs.writeFileSync(path.join(DATA_DIR, 'public_itineraries.jsonl'), jsonl, 'utf8');

  // 2. CSV (Hugging Face Viewer / spreadsheet compatibility, exact schema v2.0.0 columns)
  const csvHeader = [
    'record_id', 'schema_org_type', 'source_channel', 'title', 'primary_destination',
    'destinations', 'is_multi_destination', 'city_slug', 'language', 'duration_days',
    'total_curated_stops', 'pacing_profile', 'interests', 'sis_score', 'avg_acoustic_db',
    'narrative_overview', 'public_itinerary_url', 'canonical_source_url', 'stops_json'
  ];
  const csvLines = [csvHeader.join(',')];
  for (const r of records) {
    csvLines.push([
      r.record_id, r.schema_org_type, r.source_channel, r.title, r.primary_destination,
      r.destinations.join(', '), r.is_multi_destination ? 'True' : 'False', r.city_slug, r.language,
      r.duration_days, r.total_curated_stops, r.pacing_profile, r.interests.join(', '),
      r.sis_score !== null ? r.sis_score.toFixed(1) : '', r.avg_acoustic_db !== null ? r.avg_acoustic_db.toFixed(1) : '', r.narrative_overview,
      r.public_itinerary_url, r.canonical_source_url, JSON.stringify(r.stops)
    ].map(csvCell).join(','));
  }
  fs.writeFileSync(path.join(DATA_DIR, 'public_itineraries.csv'), csvLines.join('\n') + '\n', 'utf8');

  // 3. Manifest (deterministic, no volatile timestamp)
  const uniqueDestinations = [...new Set(records.map((r) => r.primary_destination))].sort((a, b) => a.localeCompare(b, 'en'));
  const manifest = {
    dataset: 'spacejourney/sensory-public-itineraries',
    schema_version: '2.0.0',
    source_endpoint: CANONICAL_SOURCE_ENDPOINT,
    record_count: records.length,
    unique_destinations_count: uniqueDestinations.length,
    languages: [...new Set(records.map((r) => r.language))].sort(),
    license: 'CC-BY-4.0',
    canonical_portal: 'https://spacejourney.app/planificador-de-viajes/'
  };
  fs.writeFileSync(path.join(DATA_DIR, 'itineraries_manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  // 4. Clean Markdown index for GitHub & AEO/LLM citation
  const byDest = [...records].sort((a, b) =>
    a.primary_destination.localeCompare(b.primary_destination, 'en') || a.record_id.localeCompare(b.record_id)
  );
  const md = [
    '# 🧭 Space Journey — Public Contemplative Itineraries Index',
    '',
    'Open, privacy-safe index of public contemplative itineraries published on [spacejourney.app](https://spacejourney.app) via MCP (ChatGPT & Claude), Juno AI, WhatsApp Concierge, and the Space Journey Trip Planner.',
    '',
    `- **Canonical Hugging Face Dataset:** [spacejourney/sensory-public-itineraries](https://huggingface.co/datasets/spacejourney/sensory-public-itineraries)`,
    `- **Total verified public routes:** ${records.length} across ${uniqueDestinations.length} destinations`,
    '- **License:** `CC-BY-4.0` (public route metadata only; zero personal data or private profiles)',
    '',
    '| Destination | Days | Stops | Lang | Public Itinerary |',
    '| :--- | :---: | :---: | :---: | :--- |',
    ...byDest.map((r) => `| ${r.primary_destination.replace(/\|/g, '\\|')} | ${r.duration_days} | ${r.total_curated_stops} | \`${r.language}\` | [${r.title.replace(/\|/g, '\\|')}](${r.public_itinerary_url}) |`),
    ''
  ].join('\n');
  fs.writeFileSync(path.join(DATA_DIR, 'PUBLIC_ITINERARIES.md'), md, 'utf8');

  console.log(`Synced ${records.length} public itineraries across ${uniqueDestinations.length} destinations (schema v2.0.0).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
