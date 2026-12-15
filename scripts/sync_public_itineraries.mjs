/**
 * Space Journey — Autonomous Public Itineraries Indexer (GitHub + Hugging Face)
 * Fetches strictly public community routes from spacejourney.app, strips all PII/creator fields,
 * and writes deterministic JSON, JSONL (Hugging Face Parquet-ready), and Markdown outputs.
 * Zero external dependencies (Node.js 22+).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const SOURCE_URL = 'https://spacejourney.app/wp-json/sj/v1/itineraries/community';
const SITE_ROOT = 'https://spacejourney.app';
const ROUTE_PATHS = {
  es: '/ruta/',
  en: '/en/my-travel-route/',
  pt: '/pt-br/minha-rota-de-viagem/'
};

function cleanText(value, maxLen = 240) {
  const s = String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[\u0000-\u001f]/g, ' ')
    .replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g, '')
    .replace(/(?:\+?\d[\s().-]*){7,}/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return s.slice(0, maxLen);
}

function normalizeLang(raw, sampleUrl = '') {
  const l = String(raw || '').toLowerCase().trim();
  if (l.startsWith('pt')) return 'pt';
  if (l === 'es' || l.startsWith('es-')) return 'es';
  if (l === 'en' || l.startsWith('en-')) return 'en';
  try {
    const p = new URL(sampleUrl).pathname;
    if (p.startsWith('/pt-br/')) return 'pt';
    if (p.startsWith('/en/')) return 'en';
  } catch {
    // default
  }
  return 'es';
}

async function main() {
  const res = await fetch(SOURCE_URL, {
    headers: { Accept: 'application/json', 'User-Agent': 'SpaceJourney-OpenIndex-Sync/1.0' }
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch community itineraries: HTTP ${res.status}`);
  }
  const payload = await res.json();
  if (!Array.isArray(payload?.itineraries)) {
    throw new Error('Invalid community payload: expected itineraries array.');
  }

  const seen = new Set();
  const rows = [];

  for (const raw of payload.itineraries) {
    if (!raw || typeof raw !== 'object') continue;
    const token = String(raw.share_token || '').trim();
    if (!/^sj-[a-zA-Z0-9_-]{1,100}$/.test(token) || seen.has(token)) continue;
    seen.add(token);

    const title = cleanText(raw.title, 140);
    const destination = cleanText(raw.city || raw.destination, 80);
    if (!title || !destination) continue;

    const daysArr = Array.isArray(raw.days) ? raw.days : [];
    const sampleUrl = daysArr
      .flatMap((d) => (Array.isArray(d?.cards) ? d.cards : []))
      .find((c) => c?.url)?.url || '';

    const language = normalizeLang(raw.language || raw.lang, sampleUrl);
    const stops = daysArr
      .flatMap((d) => (Array.isArray(d?.cards) ? d.cards : []))
      .map((c) => cleanText(c?.title, 120))
      .filter(Boolean)
      .slice(0, 18);

    const durationDays = Number(raw.duration_days) > 0
      ? Math.min(14, Math.round(Number(raw.duration_days)))
      : Math.max(1, Math.min(14, daysArr.filter((d) => Array.isArray(d?.cards) && d.cards.length).length || 1));

    const publicUrl = `${SITE_ROOT}${ROUTE_PATHS[language] || ROUTE_PATHS.es}?trip=${encodeURIComponent(token)}`;

    rows.push({
      trip_id: token,
      title,
      destination,
      duration_days: durationDays,
      language,
      summary: cleanText(raw.summary, 300),
      stops,
      public_url: publicUrl,
      source: 'spacejourney.app',
      license: 'CC-BY-4.0'
    });
  }

  rows.sort((a, b) => a.destination.localeCompare(b.destination, 'en') || a.trip_id.localeCompare(b.trip_id));
  fs.mkdirSync(DATA_DIR, { recursive: true });

  const jsonDoc = {
    schema: 'space-journey-public-itineraries-v1',
    license: 'CC-BY-4.0',
    canonical_source: 'https://spacejourney.app',
    total_routes: rows.length,
    routes: rows
  };
  fs.writeFileSync(path.join(DATA_DIR, 'public_itineraries_index.json'), JSON.stringify(jsonDoc, null, 2) + '\n', 'utf8');

  const jsonl = rows.map((r) => JSON.stringify(r)).join('\n') + (rows.length ? '\n' : '');
  fs.writeFileSync(path.join(DATA_DIR, 'public_itineraries_index.jsonl'), jsonl, 'utf8');

  const md = [
    '# 🧭 Space Journey — Public Contemplative Itineraries Index',
    '',
    'Open, privacy-safe index of public contemplative itineraries published on [spacejourney.app](https://spacejourney.app) via MCP (Claude & ChatGPT), Juno AI, WhatsApp Concierge, and the Space Journey Trip Planner.',
    '',
    `- **Total verified public routes:** ${rows.length}`,
    '- **License:** `CC-BY-4.0` (public route metadata only; zero personal data or private profiles)',
    '- **Canonical source:** https://spacejourney.app',
    '',
    '| Destination | Days | Lang | Public Itinerary |',
    '| :--- | :---: | :---: | :--- |',
    ...rows.map((r) => `| ${r.destination.replace(/\|/g, '\\|')} | ${r.duration_days} | \`${r.language}\` | [${r.title.replace(/\|/g, '\\|')}](${r.public_url}) |`),
    ''
  ].join('\n');
  fs.writeFileSync(path.join(DATA_DIR, 'PUBLIC_ITINERARIES.md'), md, 'utf8');

  console.log(`Synced ${rows.length} privacy-safe public itineraries into ${DATA_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
