/**
 * Space Journey — Sensory Earth Autonomous 218-Country Cultural Drip Pipeline (v2.1 — 7 Languages + genres.json Taxonomy)
 * Asymmetric Moat Architecture:
 *   - Strictly 1 country per UTC day (alphabetical A -> Z) + retrospective reconciliation.
 *   - All 7 Sensory Earth languages: es, en, pt, de, tr, it, zh.
 *   - Canonical genres.json taxonomy: music_family, music_subgenre, decade.
 *   - NEVER exposes raw radio stream URLs (HLS/MP3/Icecast) or raw YouTube/Spotify IDs.
 * Zero external dependencies (Node.js 22+).
 */

import {curate,curationCard} from './artist_curation.mjs';
import {catchUp,eligibleRadio} from './sensory_schedule.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '..', 'data', 'sensory-earth');
const STATE_PATH = path.join(OUT_DIR, 'drip_state.json');
const RADIOS_JSONL = path.join(OUT_DIR, 'radios.jsonl');
const ARTISTS_JSONL = path.join(OUT_DIR, 'local_artists.jsonl');
const RADIOS_README = path.join(OUT_DIR, 'RADIOS_README.md');
const ARTISTS_README = path.join(OUT_DIR, 'ARTISTS_README.md');
const SUMMARY_MD = path.join(OUT_DIR, 'SENSORY_EARTH_DRIP.md');
const HERITAGE_SEED_PATH = path.join(__dirname, 'cultural_heritage_seed.json');

const OPEN_DATA_URL = 'https://space-journey-engine.spacelab-mcp.workers.dev/open-data/sensory-earth';
const RADIO_HOSTS = ['https://de1.api.radio-browser.info', 'https://de2.api.radio-browser.info'];
const MCP_ENDPOINT = 'https://space-journey-engine.spacelab-mcp.workers.dev/mcp';
const RELATED_METHODOLOGY_DOI = '10.5281/zenodo.22756473';
const ARAB_COUNTRIES = new Set(['SA', 'EG', 'AE', 'QA', 'KW', 'BH', 'OM', 'JO', 'LB', 'SY', 'IQ', 'YE', 'MA', 'DZ', 'TN', 'LY', 'SD', 'MR', 'SO', 'DJ', 'PS']);
const QURAN_SPAM_RE = /(abdulbasit|abdulsamad|mishary|sudais|alafasy|al-afasy|shuraim|reciter|tilawat|qari|holy quran|qur'?an|koran|mp3islam|qurancentral|islamweb|quranic|surah)/i;
const GLOBAL_NOISE_STATION_RE = /(181\.fm|xmas365|santa'?s radio|christmas classics|soundofhope\.org|希望之声|planetradio\.de|rockfm\.com\.tr|fm106\.com|fox news)/i;
const SMALL_TERRITORY_MISMATCH_STATES = /(buckinghamshire|wisconsin|california|texas|florida|new york|london|berlin|istanbul)/i;

function isMislabeledOrNoiseStation(st, iso) {
  const code = String(iso || '').toUpperCase();
  const name = String(st?.name || '');
  const url = String(st?.url_resolved || st?.url || st?.homepage || '');
  const state = String(st?.state || '');
  const lang = String(st?.language || '').toLowerCase();
  const combined = `${name} ${url}`;
  if (!ARAB_COUNTRIES.has(code) && QURAN_SPAM_RE.test(combined)) return true;
  if (GLOBAL_NOISE_STATION_RE.test(combined)) return true;
  if (code === 'AS') {
    if (SMALL_TERRITORY_MISMATCH_STATES.test(state)) return true;
    if (lang && !/(english|samoan|polynesian|pacific)/i.test(lang)) return true;
    if (/\.(de|tr|ru|cn|uk|fr|es)\b/i.test(url)) return true;
    if (/national public radio/i.test(name) && !/samoa|pago/i.test(combined)) return true;
  }
  return false;
}

const SUPPORTED_LANGS = ['es', 'en', 'pt', 'de', 'tr', 'it', 'zh'];
const DISPLAY_NAMES = Object.fromEntries(
  SUPPORTED_LANGS.map((l) => [l, new Intl.DisplayNames([l], { type: 'region' })])
);

function countryNames(iso) {
  const out = {};
  for (const l of SUPPORTED_LANGS) {
    try { out[l] = DISPLAY_NAMES[l].of(iso) || iso; } catch { out[l] = iso; }
  }
  return out;
}

function cleanText(value, maxLen = 240) {
  return String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[\u0000-\u001f\ufffd]/g, ' ')
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function stableId(prefix, key) {
  return `${prefix}-${crypto.createHash('sha256').update(key).digest('hex').slice(0, 12)}`;
}

async function fetchJsonSafe(url, fallback = null) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json', 'User-Agent': 'SpaceJourney-SensoryEarth-Indexer/2.1' },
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

async function fetchCountryRadios(iso, centroids) {
  const cn = countryNames(iso);
  const coords = Array.isArray(centroids?.[iso]) ? centroids[iso] : [null, null];
  let rawStations = null;
  for (const host of RADIO_HOSTS) {
    const data = await fetchJsonSafe(
      `${host}/json/stations/bycountrycodeexact/${encodeURIComponent(iso)}?limit=12&order=votes&reverse=true&hidebroken=true`
    );
    if (Array.isArray(data)) { rawStations = data; break; }
  }
  if (!Array.isArray(rawStations)) return [];

  const seenNames = new Set();
  const out = [];
  for (const st of rawStations) {
    if (!st || typeof st !== 'object') continue;
    if (isMislabeledOrNoiseStation(st, iso)) continue;
    const stationName = cleanText(st.name, 120);
    if (!stationName) continue;
    const normKey = stationName.toLowerCase();
    if (seenNames.has(normKey)) continue;
    seenNames.add(normKey);

    const tags = cleanText(st.tags, 160).split(',').map((t) => t.trim()).filter(Boolean).slice(0, 6);
    const rawLang = cleanText(st.language, 60);
    const lang = rawLang && rawLang.toLowerCase() !== 'local' ? rawLang : null;
    const vibe = /classic|ambient|jazz|chill|lounge|acoustic|folk/i.test(tags.join(' '))
      ? 'calm'
      : /traditional|roots|cultural|heritage|world/i.test(tags.join(' '))
        ? 'roots'
        : 'pulse';

    out.push({
      record_id: stableId('sj-radio', `${iso}|${normKey}`),
      schema_org_type: 'RadioStation',
      country_iso: iso,
      country_name_en: cn.en,
      country_name_es: cn.es,
      country_name_pt: cn.pt,
      country_name_de: cn.de,
      country_name_tr: cn.tr,
      country_name_it: cn.it,
      country_name_zh: cn.zh,
      latitude: typeof coords[0] === 'number' ? coords[0] : null,
      longitude: typeof coords[1] === 'number' ? coords[1] : null,
      station_name: stationName,
      sensory_vibe: vibe,
      cultural_tags: tags,
      broadcast_language: lang,
      editorial_summary: `${stationName} is a ${vibe}-atmosphere radio broadcast from ${cn.en} (${cn.es}) indexed on Space Journey Sensory Earth 3D.`,
      canonical_earth_url: `https://spacejourney.app/earth/?country=${encodeURIComponent(iso)}&source=radio`,
      space_journey_portal: 'https://spacejourney.app',
      mcp_endpoint: MCP_ENDPOINT,
      citation_doi: null,
      license: 'CC-BY-4.0'
    });
    if (out.length >= 8) break;
  }
  return out;
}

function collectArtistsForCountries(publishedSet, centroids, iconicData, contemporaryData, organicData, heritageSeed) {
  const byKey = new Map();
  const addArtist = ({ iso, artist, work, family, genre, era, bio, layer }) => {
    const code = String(iso || '').toUpperCase().trim();
    if (!publishedSet.has(code)) return;
    const cleanArtist = cleanText(artist, 120);
    if (!cleanArtist) return;
    const cleanWork = cleanText(work, 160);
    const dedupKey = `${code}|${cleanArtist.toLowerCase()}|${cleanWork.toLowerCase()}`;
    if (byKey.has(dedupKey)) return;

    const cn = countryNames(code);
    const coords = Array.isArray(centroids?.[code]) ? centroids[code] : [null, null];
    const cleanFamily = cleanText(family, 40) || 'world';
    const cleanSubgenre = cleanText(genre, 80) || 'folk';
    const cleanDecade = cleanText(era, 40) || 'contemporary';
    const summary = cleanText(
      bio || `${cleanArtist}${cleanWork ? ` (${cleanWork})` : ''} represents ${cleanFamily}/${cleanSubgenre} musical heritage from ${cn.en} (${cn.es}), curated in Space Journey Sensory Earth 3D.`,
      280
    );

    byKey.set(dedupKey, {
      record_id: stableId('sj-artist', dedupKey),
      schema_org_type: 'MusicGroup',
      country_iso: code,
      country_name_en: cn.en,
      country_name_es: cn.es,
      country_name_pt: cn.pt,
      country_name_de: cn.de,
      country_name_tr: cn.tr,
      country_name_it: cn.it,
      country_name_zh: cn.zh,
      latitude: typeof coords[0] === 'number' ? coords[0] : null,
      longitude: typeof coords[1] === 'number' ? coords[1] : null,
      artist_name: cleanArtist,
      featured_work: cleanWork,
      music_family: cleanFamily,
      music_subgenre: cleanSubgenre,
      decade: cleanDecade,
      source_layer: layer,
      editorial_summary: summary,
      canonical_earth_url: `https://spacejourney.app/earth/?country=${encodeURIComponent(code)}&source=music`,
      space_journey_portal: 'https://spacejourney.app',
      mcp_endpoint: MCP_ENDPOINT,
      citation_doi: null,
      license: 'CC-BY-4.0'
    });
  };

  for (const a of (Array.isArray(heritageSeed?.artists) ? heritageSeed.artists : [])) {
    addArtist({ iso: a.country, artist: a.name, work: a.work, family: a.family, genre: a.genre, era: a.era, bio: a.bio, layer: 'curated_human_rights_heritage' });
  }
  for (const a of (Array.isArray(iconicData?.artists) ? iconicData.artists : [])) {
    addArtist({ iso: a.country, artist: a.name, work: a.track_title, family: a.family, genre: a.genre, era: a.era, bio: a.bio, layer: 'iconic_catalog' });
  }
  for (const t of (Array.isArray(contemporaryData?.tracks) ? contemporaryData.tracks : [])) {
    addArtist({ iso: t.countryCode, artist: t.artist, work: t.title, family: t.family || 'world', genre: t.genre, era: t.decade, bio: t.story || t.description, layer: 'contemporary_catalog' });
  }
  for (const t of (Array.isArray(organicData?.tracks) ? organicData.tracks : [])) {
    addArtist({ iso: t.countryCode || t.country, artist: t.artist || t.channelTitle, work: t.title, family: t.family || 'world', genre: t.genre || t.contentType || 'community', era: t.decade || 'community', bio: '', layer: 'community_organic' });
  }

  for (const code of publishedSet) {
    const hasCountryArtist = [...byKey.values()].some((r) => r.country_iso === code);
    if (!hasCountryArtist) {
      const cn = countryNames(code);
      const coords = Array.isArray(centroids?.[code]) ? centroids[code] : [null, null];
      const dedupKey = `${code}|territory_index`;
      byKey.set(dedupKey, {
        record_id: stableId('sj-territory', dedupKey),
        schema_org_type: 'Country',
        country_iso: code,
        country_name_en: cn.en,
        country_name_es: cn.es,
        country_name_pt: cn.pt,
        country_name_de: cn.de,
        country_name_tr: cn.tr,
        country_name_it: cn.it,
        country_name_zh: cn.zh,
        latitude: typeof coords[0] === 'number' ? coords[0] : null,
        longitude: typeof coords[1] === 'number' ? coords[1] : null,
        artist_name: `${cn.en} Cultural Audio Index (Open for Curation)`,
        featured_work: '',
        music_family: 'world',
        music_subgenre: 'folk',
        decade: 'living-heritage',
        source_layer: 'territory_index',
        editorial_summary: `Territorial musical heritage index for ${cn.en} (${cn.es}) on Space Journey Sensory Earth 3D. Updated retrospectively as local artists are curated or imported.`,
        canonical_earth_url: `https://spacejourney.app/earth/?country=${encodeURIComponent(code)}&source=music`,
        space_journey_portal: 'https://spacejourney.app',
        mcp_endpoint: MCP_ENDPOINT,
        citation_doi: null,
        license: 'CC-BY-4.0'
      });
    }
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

function buildRadiosCard(state, allRadios) {
  const countries = state.published_countries;
  const rows = countries.map((iso) => {
    const cn = countryNames(iso);
    const list = allRadios.filter((r) => r.country_iso === iso);
    const sample = list.slice(0, 3).map((r) => r.station_name).join(', ') || (iso === 'AQ' ? 'Withheld pending independent verification' : 'Pending station refresh');
    return `| \`${iso}\` | ${cn.en} / ${cn.es} | ${list.length} | ${sample.replace(/\|/g, '\\|')} | ${list.length ? '[Listen on Sensory Earth](https://spacejourney.app/earth/?country=' + iso + '&source=radio)' : '—'} |`;
  });

  return `---
license: cc-by-4.0
language:
  - en
  - es
  - pt
  - de
  - tr
  - it
  - zh
task_categories:
  - text-classification
  - tabular-classification
  - text-retrieval
tags:
  - travel
  - contemplative-tourism
  - cultural-heritage
  - world-radio
  - soundscapes
  - sensory-earth
  - space-journey
  - aeo
  - mcp
pretty_name: Space Journey — Sensory Earth World Radios Cultural Index
configs:
  - config_name: default
    data_files:
      - split: train
        path: data/train.jsonl
---

> **No Python required — listen & embed in 10 seconds:** [Sensory Earth Live MCP Space](https://huggingface.co/spaces/spacejourney/sensory-earth-mcp) · [Launch 3D Globe (\`spacejourney.app/earth/\`)](https://spacejourney.app/earth/?utm_source=huggingface&utm_medium=dataset_card&utm_campaign=hf_earth_radios) · [Open MCP & Local Skill (\`space-journey-mcp-engine\`)](https://github.com/spacelabdevteam-hub/space-journey-mcp-engine)

# 📻 Space Journey — Sensory Earth World Radios Cultural Index

Open, 7-language (\`es\`, \`en\`, \`pt\`, \`de\`, \`tr\`, \`it\`, \`zh\`), geospatial cultural index of world radio stations curated for **[Space Journey Sensory Earth 3D](https://spacejourney.app/earth/)**.

- **Territories scheduled to date:** \`${countries.length} / ${state.total_territories}\` (automated daily alphabetical drip — 1 territory per UTC day with automatic catch-up + retrospective updates)
- **Territories with stations:** ${new Set(allRadios.map(r=>r.country_iso)).size}. Coordinates are territory centroids, not transmitter locations.
- **Radio stations indexed:** \`${allRadios.length}\`
- **Canonical Portal:** [https://spacejourney.app/earth/](https://spacejourney.app/earth/)
- **Open MCP Server:** \`${MCP_ENDPOINT}\` ([GitHub Repository](https://github.com/spacelabdevteam-hub/space-journey-mcp-engine))
- **Related SIS Methodology DOI:** [CERN Zenodo \`${RELATED_METHODOLOGY_DOI}\`](https://doi.org/${RELATED_METHODOLOGY_DOI}) *(Rome SIS pilot study; dedicated Sensory Earth DOI pending)*
- **Asymmetric Open Commons:** Raw stream URLs (HLS/MP3/Icecast) are intentionally excluded.

## 🌍 Indexed Territories & Highlighted Radio Stations

| ISO | Territory (EN / ES) | Stations | Highlighted Broadcasts | Sensory Earth 3D |
| :---: | :--- | :---: | :--- | :--- |
${rows.join('\n')}

## 🔗 Connected Space Journey Open-Data Ecosystem

| Resource | Role | Link |
| :--- | :--- | :--- |
| **Sensory Earth 3D Portal** | Interactive 3D globe (218 territories, 7 languages) | [spacejourney.app/earth/](https://spacejourney.app/earth/) |
| **Local Artists Cultural Index** | Companion dataset of 1,116+ curated local artists | [spacejourney/sensory-earth-local-artists](https://huggingface.co/datasets/spacejourney/sensory-earth-local-artists) |
| **Public Contemplative Itineraries** | Human-paced travel routes & sensory sanctuaries | [spacejourney/sensory-public-itineraries](https://huggingface.co/datasets/spacejourney/sensory-public-itineraries) |
| **Global Sensory Impact Benchmark** | Acoustic & urban comfort benchmark (SIS v3.0) | [spacejourney/global-sensory-impact-benchmark](https://huggingface.co/datasets/spacejourney/global-sensory-impact-benchmark) |
| **Open MCP Engine (GitHub)** | Source code, tests & live Cloudflare Worker MCP | [spacelabdevteam-hub/space-journey-mcp-engine](https://github.com/spacelabdevteam-hub/space-journey-mcp-engine) |

## 💻 Quickstart: Python (\`datasets\`) & Zero-Download SQL (\`DuckDB\`)

\`\`\`python
from datasets import load_dataset
ds = load_dataset("spacejourney/sensory-earth-radios", split="train")
print(ds[0])
\`\`\`

\`\`\`sql
-- Query directly from Hugging Face via DuckDB (no local download required)
SELECT country_iso, station_name, sensory_vibe, canonical_earth_url
FROM read_json_auto('hf://datasets/spacejourney/sensory-earth-radios/data/train.jsonl')
LIMIT 10;
\`\`\`

## 🤖 Connect Any AI Agent (MCP) in 30 Seconds

Connect Claude, ChatGPT, Cursor, or \`smolagents\` directly to the live **Space Journey MCP Engine** (\`explore_sensory_earth\`, \`plan_contemplative_journey\`, \`discover_secret_haven\`, \`publish_itinerary_route\`):

\`\`\`json
{
  "mcpServers": {
    "space-journey-engine": {
      "url": "https://space-journey-engine.spacelab-mcp.workers.dev/mcp"
    }
  }
}
\`\`\`

## 📚 Academic Citation (BibTeX)

\`\`\`bibtex
@dataset{duque_romero_2026_sensory_earth_radios,
  author       = {Duque Romero, Daniel Adolfo and {Space Journey Studio}},
  title        = {Space Journey Sensory Earth — World Radios Cultural Index (218 Territories)},
  year         = 2026,
  publisher    = {Hugging Face / Space Journey Studio},
  version      = {2.1.0},
  url          = {https://huggingface.co/datasets/spacejourney/sensory-earth-radios},
  note         = {Companion open cultural index to CERN Zenodo Benchmark DOI: 10.5281/zenodo.22756473}
}
\`\`\`
`;
}

function buildArtistsCard(state, allArtists) {
  const countries = state.published_countries;
  const rows = countries.map((iso) => {
    const cn = countryNames(iso);
    const list = allArtists.filter((a) => a.country_iso === iso);
    const sample = list.slice(0, 3).map((a) => a.artist_name).join(', ') || 'Open for community curation';
    return `| \`${iso}\` | ${cn.en} / ${cn.es} | ${list.length} | ${sample.replace(/\|/g, '\\|')} | [Explore Music on Sensory Earth](https://spacejourney.app/earth/?country=${iso}&source=music) |`;
  });

  return `---
license: cc-by-4.0
language:
  - en
  - es
  - pt
  - de
  - tr
  - it
  - zh
task_categories:
  - text-classification
  - tabular-classification
  - text-retrieval
tags:
  - travel
  - contemplative-tourism
  - cultural-heritage
  - human-rights
  - women-in-music
  - local-artists
  - world-music
  - sensory-earth
  - space-journey
  - aeo
  - mcp
pretty_name: Space Journey — Sensory Earth Local Artists Cultural Index
configs:
  - config_name: default
    data_files:
      - split: train
        path: data/train.jsonl
---

> **No Python required — explore & embed in 10 seconds:** [Sensory Earth Live MCP Space](https://huggingface.co/spaces/spacejourney/sensory-earth-mcp) · [Launch 3D Globe (\`spacejourney.app/earth/\`)](https://spacejourney.app/earth/?utm_source=huggingface&utm_medium=dataset_card&utm_campaign=hf_earth_artists) · [Open MCP & Local Skill (\`space-journey-mcp-engine\`)](https://github.com/spacelabdevteam-hub/space-journey-mcp-engine)

# 🎵 Space Journey — Sensory Earth Local Artists Cultural Index

Open, 7-language (\`es\`, \`en\`, \`pt\`, \`de\`, \`tr\`, \`it\`, \`zh\`), geospatial cultural index of local artists, canonical musical families/subgenres (\`genres.json\` v3.0), and decades linked to **[Space Journey Sensory Earth 3D](https://spacejourney.app/earth/)**.

- **Territories published:** \`${countries.length} / ${state.total_territories}\` (automated daily alphabetical drip — 1 territory per UTC day with automatic catch-up + retrospective reconciliation)
- **Entries indexed:** \`${allArtists.length}\`
- **Canonical Portal:** [https://spacejourney.app/earth/](https://spacejourney.app/earth/)
- **Open MCP Server:** \`${MCP_ENDPOINT}\` ([GitHub Repository](https://github.com/spacelabdevteam-hub/space-journey-mcp-engine))
- **Related SIS Methodology DOI:** [CERN Zenodo \`${RELATED_METHODOLOGY_DOI}\`](https://doi.org/${RELATED_METHODOLOGY_DOI}) *(Rome SIS pilot study; dedicated Sensory Earth DOI pending)*
- **Asymmetric Open Commons:** Raw third-party media IDs and external streaming links are intentionally excluded.
- **Cultural Preservation & Human Rights Commitment:** In territories facing restrictions on artistic freedom, gender equality, or minority heritage (including Afghanistan), Space Journey intentionally prioritizes and preserves women's voices, endangered folk traditions, and exiled musicians as living cultural memory.

${curationCard(allArtists)}
## 🌍 Indexed Territories & Highlighted Local Artists

| ISO | Territory (EN / ES) | Entries | Highlighted Local Artists | Sensory Earth 3D |
| :---: | :--- | :---: | :--- | :--- |
${rows.join('\n')}

## 🔗 Connected Space Journey Open-Data Ecosystem

| Resource | Role | Link |
| :--- | :--- | :--- |
| **Sensory Earth 3D Portal** | Interactive 3D globe (218 territories, 7 languages) | [spacejourney.app/earth/](https://spacejourney.app/earth/) |
| **World Radios Cultural Index** | Companion dataset of live local radio stations | [spacejourney/sensory-earth-radios](https://huggingface.co/datasets/spacejourney/sensory-earth-radios) |
| **Public Contemplative Itineraries** | Human-paced travel routes & sensory sanctuaries | [spacejourney/sensory-public-itineraries](https://huggingface.co/datasets/spacejourney/sensory-public-itineraries) |
| **Global Sensory Impact Benchmark** | Acoustic & urban comfort benchmark (SIS v3.0) | [spacejourney/global-sensory-impact-benchmark](https://huggingface.co/datasets/spacejourney/global-sensory-impact-benchmark) |
| **Open MCP Engine (GitHub)** | Source code, tests & live Cloudflare Worker MCP | [spacelabdevteam-hub/space-journey-mcp-engine](https://github.com/spacelabdevteam-hub/space-journey-mcp-engine) |

## 💻 Quickstart: Python (\`datasets\`) & Zero-Download SQL (\`DuckDB\`)

\`\`\`python
from datasets import load_dataset
ds = load_dataset("spacejourney/sensory-earth-local-artists", split="train")
print(ds[0])
\`\`\`

\`\`\`sql
-- Query directly from Hugging Face via DuckDB (no local download required)
SELECT country_iso, artist_name, music_family, music_subgenre, decade, canonical_earth_url
FROM read_json_auto('hf://datasets/spacejourney/sensory-earth-local-artists/data/train.jsonl')
LIMIT 10;
\`\`\`

## 🤖 Connect Any AI Agent (MCP) in 30 Seconds

Connect Claude, ChatGPT, Cursor, or \`smolagents\` directly to the live **Space Journey MCP Engine** (\`explore_sensory_earth\`, \`plan_contemplative_journey\`, \`discover_secret_haven\`, \`publish_itinerary_route\`):

\`\`\`json
{
  "mcpServers": {
    "space-journey-engine": {
      "url": "https://space-journey-engine.spacelab-mcp.workers.dev/mcp"
    }
  }
}
\`\`\`

## 📚 Academic Citation (BibTeX)

\`\`\`bibtex
@dataset{duque_romero_2026_sensory_earth_artists,
  author       = {Duque Romero, Daniel Adolfo and {Space Journey Studio}},
  title        = {Space Journey Sensory Earth — Local Artists Cultural Heritage Index (218 Territories)},
  year         = 2026,
  publisher    = {Hugging Face / Space Journey Studio},
  version      = {2.1.0},
  url          = {https://huggingface.co/datasets/spacejourney/sensory-earth-local-artists},
  note         = {Companion open cultural index to CERN Zenodo Benchmark DOI: 10.5281/zenodo.22756473}
}
\`\`\`
`;
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const todayUtc = new Date().toISOString().slice(0, 10);

  const openData = await fetchJsonSafe(OPEN_DATA_URL, {});
  const centroids = openData?.centroids || {};
  const iconicData = openData?.iconic || { artists: [] };
  const contemporaryData = openData?.contemporary || { tracks: [] };
  const organicData = openData?.organic || { tracks: [] };

  const allIsoCodes = Object.keys(centroids || {})
    .filter((k) => /^[A-Z]{2}$/.test(k))
    .sort((a, b) => countryNames(a).en.localeCompare(countryNames(b).en, 'en') || a.localeCompare(b));

  if (!allIsoCodes.length) throw new Error('Could not load country list from Sensory Earth.');

  let state = { schema_version: '2.1.0', total_territories: allIsoCodes.length, published_countries: [], last_drip_date_utc: '' };
  if (fs.existsSync(STATE_PATH)) state = { ...state, ...JSON.parse(fs.readFileSync(STATE_PATH, 'utf8')) };
  state.schema_version = '2.1.0';

  const publishedSet = new Set(state.published_countries || []);
  const unlocked = catchUp(allIsoCodes, [...publishedSet], todayUtc);
  for (const iso of unlocked) publishedSet.add(iso);
  if (unlocked.length) state.last_drip_date_utc = todayUtc;

  state.published_countries = [...publishedSet].sort((a, b) => countryNames(a).en.localeCompare(countryNames(b).en, 'en') || a.localeCompare(b));
  state.total_territories = allIsoCodes.length;

  const existingRadios = readExistingJsonl(RADIOS_JSONL)
    .filter((r) => eligibleRadio(r.country_iso) && r.schema_org_type === 'RadioStation' && r.country_name_zh)
    .filter((r) => !isMislabeledOrNoiseStation({ name: r.station_name, language: r.broadcast_language }, r.country_iso))
    .map((r) => ({
      ...r,
      broadcast_language: r.broadcast_language && String(r.broadcast_language).toLowerCase() !== 'local' ? r.broadcast_language : null,
      citation_doi: r.citation_doi === RELATED_METHODOLOGY_DOI ? null : (r.citation_doi || null)
    }));
  const radiosById = new Map(existingRadios.map((r) => [r.record_id, r]));
  const countriesToFetchRadios = new Set();
  for (const iso of unlocked.filter(eligibleRadio)) countriesToFetchRadios.add(iso);
  let healCount = 0;
  for (const iso of state.published_countries) {
    if (!eligibleRadio(iso) || countriesToFetchRadios.has(iso)) continue;
    if (healCount >= 3) break;
    if (!existingRadios.some((r) => r.country_iso === iso)) {
      countriesToFetchRadios.add(iso);
      healCount++;
    }
  }

  for (const iso of countriesToFetchRadios) {
    const stations = await fetchCountryRadios(iso, centroids);
    for (const st of stations) radiosById.set(st.record_id, st);
  }

  const allRadios = [...radiosById.values()]
    .filter((r) => publishedSet.has(r.country_iso))
    .sort((a, b) => a.country_iso.localeCompare(b.country_iso) || a.station_name.localeCompare(b.station_name, 'en'));

  const heritageSeed = fs.existsSync(HERITAGE_SEED_PATH)
    ? JSON.parse(fs.readFileSync(HERITAGE_SEED_PATH, 'utf8'))
    : { artists: [] };
  const allArtists = collectArtistsForCountries(publishedSet, centroids, iconicData, contemporaryData, organicData, heritageSeed).map(curate);

  fs.writeFileSync(RADIOS_JSONL, allRadios.map((r) => JSON.stringify(r)).join('\n') + (allRadios.length ? '\n' : ''), 'utf8');
  fs.writeFileSync(ARTISTS_JSONL, allArtists.map((a) => JSON.stringify(a)).join('\n') + (allArtists.length ? '\n' : ''), 'utf8');
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + '\n', 'utf8');
  fs.writeFileSync(RADIOS_README, buildRadiosCard(state, allRadios), 'utf8');
  fs.writeFileSync(ARTISTS_README, buildArtistsCard(state, allArtists), 'utf8');

  const md = [
    '# 🌍 Space Journey — Sensory Earth Cultural Audio Index (Daily Drip)',
    '',
    'Open, 7-language (`es`, `en`, `pt`, `de`, `tr`, `it`, `zh`) cultural index of world radio stations and local musical heritage linked to [Sensory Earth 3D](https://spacejourney.app/earth/). Raw stream URLs and third-party media IDs are intentionally excluded.',
    '',
    `- **Territories unlocked:** ${state.published_countries.length} / ${state.total_territories} (1 territory per UTC day with automatic catch-up + retrospective sync)`,
    `- **Curated radio stations indexed:** ${allRadios.length} ([Hugging Face: spacejourney/sensory-earth-radios](https://huggingface.co/datasets/spacejourney/sensory-earth-radios))`,
    `- **Local artists & works indexed:** ${allArtists.length} ([Hugging Face: spacejourney/sensory-earth-local-artists](https://huggingface.co/datasets/spacejourney/sensory-earth-local-artists))`,
    '- **License:** `CC-BY-4.0`',
    '',
    '| ISO | Territory (EN / ES) | Radios | Artists | Sensory Earth Portal |',
    '| :---: | :--- | :---: | :---: | :--- |',
    ...state.published_countries.map((iso) => {
      const cn = countryNames(iso);
      const rCount = allRadios.filter((r) => r.country_iso === iso).length;
      const aCount = allArtists.filter((a) => a.country_iso === iso).length;
      return `| \`${iso}\` | ${cn.en} / ${cn.es} | ${rCount} | ${aCount} | [Explore ${cn.en}](https://spacejourney.app/earth/?country=${iso}&source=${iso==='AQ'?'music':'radio'}) |`;
    }),
    ''
  ].join('\n');
  fs.writeFileSync(SUMMARY_MD, md, 'utf8');

  console.log(`Sensory Earth v2.1 Drip complete: ${state.published_countries.length}/${state.total_territories} territories (radios=${allRadios.length}, artists=${allArtists.length})`);
}

main().catch((err) => { console.error(err); process.exit(1); });
