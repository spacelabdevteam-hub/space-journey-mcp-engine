/**
 * P0 Grounding & Abstention Acceptance Suite for `discover_secret_haven`
 * Validates requirements from SPACE_JOURNEY_MCP_P0_GROUNDING_BOGOTA.md:
 * 1. Reproduces audit cases (Bogotá/El Virrey, Ciudad Ficticia Bruma 274, Rome/Colosseum, Salitre, Paris/Louvre).
 * 2. Positive catalog matches return real curated entries with provenance and no unsupported claims.
 * 3. ES / EN / PT-BR localization, diacritics, and alias parity.
 * 4. Isolated Bogotá staging fixtures comparison (without vs. with staging fixtures).
 * 5. Zero write/network side effects on read-only `/mcp` and direct calls.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import worker, { discover_secret_haven } from '../worker.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BOGOTA_FIXTURES = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'bogota_pilot_grounding.json'), 'utf8')
);

const FORBIDDEN_HALLUCINATION_PATTERNS = [
  /claustro de piedra/i,
  /3 minutos a pie/i,
  /pasaje bajo el arco/i,
  /certificado bajo el est[aá]ndar de bienestar oms/i,
  /santuario de calma y luz cerca de/i
];

function assertNoHallucinatedTemplate(payload) {
  const serialized = JSON.stringify(payload);
  for (const pattern of FORBIDDEN_HALLUCINATION_PATTERNS) {
    assert.doesNotMatch(serialized, pattern, `Response must not contain fabricated template text matching ${pattern}`);
  }
}

describe('P0 Grounding: discover_secret_haven abstention & anti-hallucination', () => {
  it('abstains honestly for Bogotá / Parque El Virrey when public catalog has no Bogotá coverage', async () => {
    const res = await discover_secret_haven({
      city: 'Bogotá',
      current_crowded_spot: 'Parque El Virrey',
      language: 'es'
    });
    assert.equal(res.status, 'no_verified_match');
    assert.equal(res.city_id, null);
    assert.equal(res.secret_haven_recommendation, null);
    assert.deepEqual(res.recommendations, []);
    assert.equal(res.landmark_escaped, 'Parque El Virrey');
    assert.equal(res.provenance.verified_match, false);
    assert.equal(res.provenance.saved_route_created, false);
    assert.match(res.message, /refugio verificado/i);
    assertNoHallucinatedTemplate(res);
  });

  it('abstains honestly for fictional city "Ciudad Ficticia Bruma 274" with omitted spot (no invented Centro Histórico)', async () => {
    const res = await discover_secret_haven({
      city: 'Ciudad Ficticia Bruma 274',
      language: 'es'
    });
    assert.equal(res.status, 'no_verified_match');
    assert.equal(res.city_id, null);
    assert.equal(res.landmark_escaped, null);
    assert.equal(res.secret_haven_recommendation, null);
    assert.deepEqual(res.recommendations, []);
    assert.doesNotMatch(JSON.stringify(res), /Centro Hist[oó]rico/i);
    assertNoHallucinatedTemplate(res);
  });

  it('does not confuse a neighborhood ("Salitre") with a curated city', async () => {
    const res = await discover_secret_haven({
      city: 'Salitre',
      language: 'es'
    });
    assert.equal(res.status, 'no_verified_match');
    assert.equal(res.city_id, null);
    assert.equal(res.secret_haven_recommendation, null);
    assert.deepEqual(res.recommendations, []);
    assertNoHallucinatedTemplate(res);
  });

  it('abstains when city is omitted instead of silently defaulting to Roma', async () => {
    const res = await discover_secret_haven({ language: 'en' });
    assert.equal(res.status, 'no_verified_match');
    assert.equal(res.provenance.reason, 'city_missing');
    assert.equal(res.secret_haven_recommendation, null);
    assert.deepEqual(res.recommendations, []);
  });
});

describe('P0 Grounding: Verified positive matches & trilingual parity', () => {
  it('returns verified English Rome catalog record for Rome / Colosseum (no Spanish cloister, no WHO claim)', async () => {
    const res = await discover_secret_haven({
      city: 'Rome',
      current_crowded_spot: 'Colosseum',
      language: 'en'
    });
    assert.equal(res.status, 'verified_match');
    assert.equal(res.city_id, 'roma');
    assert.equal(res.city, 'Rome');
    assert.equal(res.language, 'en');
    assert.ok(res.recommendations.length >= 1);
    const rec = res.secret_haven_recommendation;
    assert.match(rec.haven_id, /^ROM-\d+$/);
    assert.equal(rec.city_id, 'roma');
    assert.doesNotMatch(rec.name, /colosseum|coliseo|colosseo/i, 'Must not recommend the same crowded spot the traveler wants to escape');
    assert.ok(rec.guide_url.startsWith('https://spacejourney.app/en/'));
    assert.equal(rec.acoustic_reference.who_certification_claimed, false);
    assert.equal(rec.acoustic_reference.unit, 'dB');
    assert.equal(rec.proximity.distance_verified, false);
    assert.equal(rec.proximity.walking_time_verified, false);
    assert.equal(rec.provenance.source, 'Space Journey Curated Catalog');
    assert.equal(rec.provenance.source_url, rec.guide_url);
    assertNoHallucinatedTemplate(res);
  });

  it('maintains semantic parity (same haven_id) across ES, EN, PT-BR and accents/aliases for París / Louvre', async () => {
    const es = await discover_secret_haven({ city: 'París', current_crowded_spot: 'Louvre', language: 'es' });
    const en = await discover_secret_haven({ city: 'Paris', current_crowded_spot: 'Louvre', language: 'en' });
    const pt = await discover_secret_haven({ city: 'CDG', current_crowded_spot: 'Louvre', language: 'pt-BR' });

    for (const r of [es, en, pt]) {
      assert.equal(r.status, 'verified_match');
      assert.equal(r.city_id, 'paris');
      assert.match(r.secret_haven_recommendation.haven_id, /^PAR-\d+$/);
      assertNoHallucinatedTemplate(r);
    }

    assert.equal(es.secret_haven_recommendation.haven_id, en.secret_haven_recommendation.haven_id);
    assert.equal(en.secret_haven_recommendation.haven_id, pt.secret_haven_recommendation.haven_id);
    assert.ok(es.secret_haven_recommendation.guide_url.startsWith('https://spacejourney.app/experiencia/'));
    assert.ok(en.secret_haven_recommendation.guide_url.startsWith('https://spacejourney.app/en/'));
    assert.ok(pt.secret_haven_recommendation.guide_url.startsWith('https://spacejourney.app/pt-br/'));
  });

  it('resolves aliases and diacritics for all 6 curated cities without mixing cities', async () => {
    const cases = [
      { input: 'Roma', expectedId: 'roma', prefix: 'ROM' },
      { input: 'París', expectedId: 'paris', prefix: 'PAR' },
      { input: 'London', expectedId: 'londres', prefix: 'LON' },
      { input: 'Ciudad de México', expectedId: 'cdmx', prefix: 'MEX' },
      { input: 'Nova York', expectedId: 'new-york', prefix: 'NYC' },
      { input: 'Miami', expectedId: 'miami', prefix: 'MIA' }
    ];
    for (const c of cases) {
      const res = await discover_secret_haven({ city: c.input, language: 'es' });
      assert.equal(res.status, 'verified_match', `Expected verified_match for ${c.input}`);
      assert.equal(res.city_id, c.expectedId);
      assert.ok(res.secret_haven_recommendation.haven_id.startsWith(`${c.prefix}-`));
      assertNoHallucinatedTemplate(res);
    }
  });
});

describe('P0 Grounding: Isolated Bogotá staging pilot fixtures (without vs. with fixtures)', () => {
  it('verifies staging fixtures are strictly isolated from public catalog and HF', () => {
    assert.equal(BOGOTA_FIXTURES.staging_fixture_only, true);
    assert.equal(BOGOTA_FIXTURES.published_in_public_catalog, false);
    assert.equal(BOGOTA_FIXTURES.published_in_huggingface, false);
    assert.equal(BOGOTA_FIXTURES.records.length, 2);
  });

  it('compares Bogotá / Parque El Virrey without fixtures (abstention) vs. with staging fixtures (sourced record)', async () => {
    const withoutFixtures = await discover_secret_haven({
      city: 'Bogotá',
      current_crowded_spot: 'Parque El Virrey',
      language: 'es'
    });
    assert.equal(withoutFixtures.status, 'no_verified_match');
    assert.deepEqual(withoutFixtures.recommendations, []);

    const withFixtures = await discover_secret_haven(
      { city: 'Bogotá', current_crowded_spot: 'Parque El Virrey', language: 'es' },
      { STAGING_GROUNDING_FIXTURES: BOGOTA_FIXTURES }
    );
    assert.equal(withFixtures.status, 'verified_match');
    assert.equal(withFixtures.city_id, 'bogota');
    assert.equal(withFixtures.provenance.staging_fixture_only, true);
    assert.equal(withFixtures.provenance.published_in_public_catalog, false);
    const rec = withFixtures.secret_haven_recommendation;
    assert.equal(rec.haven_id, 'STG-BOG-VIRREY');
    assert.equal(rec.name, 'Parque El Virrey');
    assert.equal(rec.provenance.source_url, 'https://visitbogota.co/es/que-hacer-en-bogota/naturaleza/parque-el-virrey');
    assert.equal(rec.candidate_hotel.name, 'Cité Hotel');
    assert.equal(rec.candidate_hotel.distance_verified, false);
    assert.equal(rec.proximity.distance_verified, false);
    assert.equal(rec.acoustic_reference, null);
    assertNoHallucinatedTemplate(withFixtures);
  });

  it('matches Parque Simón Bolívar / Salitre in staging fixtures without inventing walking distance', async () => {
    const withFixtures = await discover_secret_haven(
      { city: 'Bogotá', current_crowded_spot: 'Salitre', language: 'es' },
      { STAGING_GROUNDING_FIXTURES: BOGOTA_FIXTURES }
    );
    assert.equal(withFixtures.status, 'verified_match');
    const rec = withFixtures.secret_haven_recommendation;
    assert.equal(rec.haven_id, 'STG-BOG-SIMON-BOLIVAR');
    assert.equal(rec.provenance.source_url, 'https://www.idrd.gov.co/parques-y-escenarios/parque-simon-bolivar');
    assert.equal(rec.candidate_hotel.name, 'DoubleTree by Hilton Bogotá Salitre AR');
    assert.equal(rec.candidate_hotel.walking_time_verified, false);
    assert.equal(rec.proximity.walking_time_verified, false);
  });
});

describe('P0 Grounding: Read-only guarantee (zero writes / zero network calls)', () => {
  it('makes zero fetch/write calls on /mcp JSON-RPC discover_secret_haven', async () => {
    const calls = [];
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async (url, init = {}) => {
      calls.push({ url: String(url), method: init.method || 'GET' });
      throw new Error('discover_secret_haven must not invoke external network calls');
    };
    try {
      const req = new Request('https://space-journey-engine.spacelab-mcp.workers.dev/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 901,
          method: 'tools/call',
          params: {
            name: 'discover_secret_haven',
            arguments: { city: 'Bogotá', current_crowded_spot: 'Parque El Virrey', language: 'es' }
          }
        })
      });
      const resp = await worker.fetch(req, {}, { waitUntil: () => {} });
      assert.equal(resp.status, 200);
      const body = await resp.json();
      assert.equal(body.result.structuredContent.status, 'no_verified_match');
      assert.equal(body.result.structuredContent.provenance.saved_route_created, false);
      assert.equal(calls.length, 0);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
