/**
 * Space Journey — Sensory Earth Autonomous Cultural Drip Pipeline
 * Asymmetric Moat Architecture:
 *   - Publishes citable cultural/musical metadata linked strictly to https://spacejourney.app/earth/
 *   - NEVER exposes raw radio stream URLs (HLS/MP3/Icecast) or raw YouTube/Spotify IDs.
 *   - Advances 1 country per day alphabetically (A -> Z) AND reconciles all previously published
 *     countries retrospectively whenever new community music or curated artists are added.
 *   - Fonoteca remains on standby by design.
 * Zero external dependencies (Node.js 22+).
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '..', 'data', 'sensory-earth');
const STATE_PATH = path.join(OUT_DIR, 'drip_state.json');
const RADIOS_JSONL = path.join(OUT_DIR, 'radios.jsonl');
const RADIOS_CSV = path.join(OUT_DIR, 'radios.csv');
const ARTISTS_JSONL = path.join(OUT_DIR, 'local_artists.jsonl');
const ARTISTS_CSV = path.join(OUT_DIR, 'local_artists.csv');
const SUMMARY_MD = path.join(OUT_DIR, 'SENSORY_EARTH_DRIP.md');

const CENTROIDS_URL = 'https://spacejourney.app/earth/assets/data/country_centroids.json';
const ICONIC_URL = 'https://spacejourney.app/earth/assets/data/iconic_artists.json';
const CONTEMPORARY_URL = 'https://spacejourney.app/earth/assets/data/sensory_contemporary_catalog.json';
const ORGANIC_POOL_URL = 'https://spacejourney.app/earth/organic-pool.php';
const RADIO_HOSTS = ['https://de1.api.radio-browser.info', 'https://de2.api.radio-browser.info'];

const regionNamesEn = new Intl.DisplayNames(['en'], { type: 'region' });

function countryName(iso) {
  try {
    return regionNamesEn.of(iso) || iso;
  } catch {
    return iso;
  }
}

function cleanText(value, maxLen = 200) {
  return String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[\u0000-\u001f\ufffd]/g, ' ')
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function csvCell(value) {
  const s = value === null || value === undefined ? '' : String(value);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function stableId(prefix, key) {
  return `${prefix}-${crypto.createHash('sha256').update(key).digest('hex').slice(0, 12)}`;
}

async function fetchJsonSafe(url, fallback = null) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json', 'User-Agent': 'SpaceJourney-SensoryEarth-Indexer/1.0' },
      signal: ctrl.signal
    });
    if (!res.ok) return fallback;
    return await res.json();
  } catch {
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchCountryRadios(iso) {
  const name = countryName(iso);
  let rawStations = null;
  for (const host of RADIO_HOSTS) {
    const data = await fetchJsonSafe(
      `${host}/json/stations/bycountrycodeexact/${encodeURIComponent(iso)}?limit=12&order=votes&reverse=true&hidebroken=true`
    );
    if (Array.isArray(data)) {
      rawStations = data;
      break;
    }
  }
  if (!Array.isArray(rawStations)) return [];

  const seenNames = new Set();
  const out = [];
  for (const st of rawStations) {
    if (!st || typeof st !== 'object') continue;
    const stationName = cleanText(st.name, 120);
    if (!stationName) continue;
    const normKey = stationName.toLowerCase();
    if (seenNames.has(normKey)) continue;
    seenNames.add(normKey);

    const tags = cleanText(st.tags, 160)
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 6);
    const lang = cleanText(st.language, 60) || 'local';
    const vibe = /classic|ambient|jazz|chill|lounge|acoustic|folk/i.test(tags.join(' '))
      ? 'calm'
      : /traditional|roots|cultural|heritage|world/i.test(tags.join(' '))
        ? 'roots'
        : 'pulse';

    out.push({
      record_id: stableId('sj-radio', `${iso}|${normKey}`),
      country_iso: iso,
      country_name: name,
      station_name: stationName,
      sensory_vibe: vibe,
      cultural_tags: tags,
      broadcast_language: lang,
      canonical_earth_url: `https://spacejourney.app/earth/?country=${encodeURIComponent(iso)}&source=radio`,
      source: 'spacejourney.app/earth',
      license: 'CC-BY-4.0'
    });
    if (out.length >= 8) break;
  }
  return out;
}

function collectArtistsForCountries(publishedSet, iconicData, contemporaryData, organicData) {
  const byKey = new Map();

  const addArtist = ({ iso, artist, work, genre, era, layer }) => {
    const code = String(iso || '').toUpperCase().trim();
    if (!publishedSet.has(code)) return;
    const cleanArtist = cleanText(artist, 120);
    if (!cleanArtist) return;
    const cleanWork = cleanText(work, 160);
    const dedupKey = `${code}|${cleanArtist.toLowerCase()}|${cleanWork.toLowerCase()}`;
    if (byKey.has(dedupKey)) return;

    byKey.set(dedupKey, {
      record_id: stableId('sj-artist', dedupKey),
      country_iso: code,
      country_name: countryName(code),
      artist_name: cleanArtist,
      featured_work: cleanWork,
      genre: cleanText(genre, 80) || 'cultural',
      era: cleanText(era, 40) || 'contemporary',
      source_layer: layer,
      canonical_earth_url: `https://spacejourney.app/earth/?country=${encodeURIComponent(code)}&source=music`,
      source: 'spacejourney.app/earth',
      license: 'CC-BY-4.0'
    });
  };

  for (const a of (Array.isArray(iconicData?.artists) ? iconicData.artists : [])) {
    addArtist({ iso: a.country, artist: a.name, work: a.track_title, genre: a.genre || a.family, era: a.era, layer: 'iconic_catalog' });
  }
  for (const t of (Array.isArray(contemporaryData?.tracks) ? contemporaryData.tracks : [])) {
    addArtist({ iso: t.countryCode, artist: t.artist, work: t.title, genre: t.genre, era: t.decade, layer: 'contemporary_catalog' });
  }
  for (const t of (Array.isArray(organicData?.tracks) ? organicData.tracks : [])) {
    addArtist({ iso: t.countryCode || t.country, artist: t.artist || t.channelTitle, work: t.title, genre: t.genre || t.contentType || 'community', era: t.decade || 'community', layer: 'community_organic' });
  }

  return [...byKey.values()].sort(
    (a, b) => a.country_iso.localeCompare(b.country_iso) || a.artist_name.localeCompare(b.artist_name, 'en')
  );
}

function readExistingJsonl(filePath) {
  if (!fs.existsSync(filePath)) return [];
  return fs.readFileSync(filePath, 'utf8').split(/\r?\n/).filter(Boolean).map((line) => {
    try { return JSON.parse(line); } catch { return null; }
  }).filter(Boolean);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const todayUtc = new Date().toISOString().slice(0, 10);

  const [centroids, iconicData, contemporaryData, organicData] = await Promise.all([
    fetchJsonSafe(CENTROIDS_URL, {}),
    fetchJsonSafe(ICONIC_URL, { artists: [] }),
    fetchJsonSafe(CONTEMPORARY_URL, { tracks: [] }),
    fetchJsonSafe(ORGANIC_POOL_URL, { tracks: [] })
  ]);

  const allIsoCodes = Object.keys(centroids || {})
    .filter((k) => /^[A-Z]{2}$/.test(k))
    .sort((a, b) => countryName(a).localeCompare(countryName(b), 'en') || a.localeCompare(b));

  if (!allIsoCodes.length) throw new Error('Could not load country list from Sensory Earth.');

  let state = { schema_version: '1.0.0', total_territories: allIsoCodes.length, published_countries: [], last_drip_date_utc: '' };
  if (fs.existsSync(STATE_PATH)) state = { ...state, ...JSON.parse(fs.readFileSync(STATE_PATH, 'utf8')) };

  const publishedSet = new Set(state.published_countries || []);
  let newlyUnlockedIso = null;

  if (state.last_drip_date_utc !== todayUtc || publishedSet.size === 0) {
    const nextIso = allIsoCodes.find((iso) => !publishedSet.has(iso));
    if (nextIso) {
      publishedSet.add(nextIso);
      newlyUnlockedIso = nextIso;
      state.last_drip_date_utc = todayUtc;
    }
  }

  state.published_countries = [...publishedSet].sort((a, b) => countryName(a).localeCompare(countryName(b), 'en') || a.localeCompare(b));
  state.total_territories = allIsoCodes.length;

  const existingRadios = readExistingJsonl(RADIOS_JSONL);
  const radiosById = new Map(existingRadios.map((r) => [r.record_id, r]));
  const countriesToFetchRadios = new Set();
  if (newlyUnlockedIso) countriesToFetchRadios.add(newlyUnlockedIso);
  let healCount = 0;
  for (const iso of state.published_countries) {
    if (healCount >= 3) break;
    if (!existingRadios.some((r) => r.country_iso === iso)) {
      countriesToFetchRadios.add(iso);
      healCount++;
    }
  }

  for (const iso of countriesToFetchRadios) {
    const stations = await fetchCountryRadios(iso);
    for (const st of stations) radiosById.set(st.record_id, st);
  }

  const allRadios = [...radiosById.values()]
    .filter((r) => publishedSet.has(r.country_iso))
    .sort((a, b) => a.country_iso.localeCompare(b.country_iso) || a.station_name.localeCompare(b.station_name, 'en'));

  const allArtists = collectArtistsForCountries(publishedSet, iconicData, contemporaryData, organicData);

  fs.writeFileSync(RADIOS_JSONL, allRadios.map((r) => JSON.stringify(r)).join('\n') + (allRadios.length ? '\n' : ''), 'utf8');
  const radioHeader = ['record_id', 'country_iso', 'country_name', 'station_name', 'sensory_vibe', 'cultural_tags', 'broadcast_language', 'canonical_earth_url', 'source', 'license'];
  fs.writeFileSync(RADIOS_CSV, [radioHeader.join(','), ...allRadios.map((r) => [r.record_id, r.country_iso, r.country_name, r.station_name, r.sensory_vibe, (r.cultural_tags || []).join('; '), r.broadcast_language, r.canonical_earth_url, r.source, r.license].map(csvCell).join(','))].join('\n') + '\n', 'utf8');

  fs.writeFileSync(ARTISTS_JSONL, allArtists.map((a) => JSON.stringify(a)).join('\n') + (allArtists.length ? '\n' : ''), 'utf8');
  const artistHeader = ['record_id', 'country_iso', 'country_name', 'artist_name', 'featured_work', 'genre', 'era', 'source_layer', 'canonical_earth_url', 'source', 'license'];
  fs.writeFileSync(ARTISTS_CSV, [artistHeader.join(','), ...allArtists.map((a) => [a.record_id, a.country_iso, a.country_name, a.artist_name, a.featured_work, a.genre, a.era, a.source_layer, a.canonical_earth_url, a.source, a.license].map(csvCell).join(','))].join('\n') + '\n', 'utf8');

  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + '\n', 'utf8');

  const md = [
    '# 🌍 Space Journey — Sensory Earth Cultural Audio Index (Daily Drip)',
    '',
    'Open, non-replicable cultural index of world radio stations and local musical heritage linked to [Sensory Earth 3D](https://spacejourney.app/earth/). Raw stream URLs and third-party media IDs are intentionally excluded.',
    '',
    `- **Territories unlocked:** ${state.published_countries.length} / ${state.total_territories} (alphabetical daily drip + retrospective community sync)`,
    `- **Curated radio stations indexed:** ${allRadios.length} ([Hugging Face: spacejourney/sensory-earth-radios](https://huggingface.co/datasets/spacejourney/sensory-earth-radios))`,
    `- **Local artists & works indexed:** ${allArtists.length} ([Hugging Face: spacejourney/sensory-earth-local-artists](https://huggingface.co/datasets/spacejourney/sensory-earth-local-artists))`,
    `- **Latest territory added:** ${newlyUnlockedIso ? `${countryName(newlyUnlockedIso)} (\`${newlyUnlockedIso}\`)` : 'Retrospective reconciliation'}`,
    '- **License:** `CC-BY-4.0`',
    '',
    '## Unlocked Territories',
    '',
    '| ISO | Territory | Radios | Local Artists | Sensory Earth Portal |',
    '| :---: | :--- | :---: | :---: | :--- |',
    ...state.published_countries.map((iso) => {
      const rCount = allRadios.filter((r) => r.country_iso === iso).length;
      const aCount = allArtists.filter((a) => a.country_iso === iso).length;
      return `| \`${iso}\` | ${countryName(iso)} | ${rCount} | ${aCount} | [Explore ${countryName(iso)}](https://spacejourney.app/earth/?country=${iso}&source=radio) |`;
    }),
    ''
  ].join('\n');
  fs.writeFileSync(SUMMARY_MD, md, 'utf8');

  console.log(`Sensory Earth Drip complete: Day ${state.published_countries.length}/${state.total_territories} (unlocked=${newlyUnlockedIso || 'none'}, radios=${allRadios.length}, artists=${allArtists.length})`);
}

main().catch((err) => { console.error(err); process.exit(1); });
