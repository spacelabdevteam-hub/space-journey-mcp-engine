---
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

> **No Python required — explore & embed in 10 seconds:** [Sensory Earth Live MCP Space](https://huggingface.co/spaces/spacejourney/sensory-earth-mcp) · [Launch 3D Globe (`spacejourney.app/earth/`)](https://spacejourney.app/earth/?utm_source=huggingface&utm_medium=dataset_card&utm_campaign=hf_earth_artists) · [Open MCP & Local Skill (`space-journey-mcp-engine`)](https://github.com/spacelabdevteam-hub/space-journey-mcp-engine)

# 🎵 Space Journey — Sensory Earth Local Artists Cultural Index

Open, 7-language (`es`, `en`, `pt`, `de`, `tr`, `it`, `zh`), geospatial cultural index of local artists, canonical musical families/subgenres (`genres.json` v3.0), and decades linked to **[Space Journey Sensory Earth 3D](https://spacejourney.app/earth/)**.

- **Territories published:** `19 / 218` (automated daily alphabetical drip — 1 territory per UTC day with automatic catch-up + retrospective reconciliation)
- **Entries indexed:** `116`
- **Canonical Portal:** [https://spacejourney.app/earth/](https://spacejourney.app/earth/)
- **Open MCP Server:** `https://space-journey-engine.spacelab-mcp.workers.dev/mcp` ([GitHub Repository](https://github.com/spacelabdevteam-hub/space-journey-mcp-engine))
- **Related SIS Methodology DOI:** [CERN Zenodo `10.5281/zenodo.22756473`](https://doi.org/10.5281/zenodo.22756473) *(Rome SIS pilot study; dedicated Sensory Earth DOI pending)*
- **Asymmetric Open Commons:** Raw third-party media IDs and external streaming links are intentionally excluded.
- **Cultural Preservation & Human Rights Commitment:** In territories facing restrictions on artistic freedom, gender equality, or minority heritage (including Afghanistan), Space Journey intentionally prioritizes and preserves women's voices, endangered folk traditions, and exiled musicians as living cultural memory.

## Cultural connections · Vínculos culturales · Vínculos culturais

| Code | English | Español | Português | Rows |
|---|---|---|---|---:|
| origin | Born or formed locally, or documented origin | Nacimiento, formación u origen local | Nascimento, formação ou origem local | 89 |
| diaspora | Documented family or migration ties | Diáspora documentada | Diáspora documentada | 5 |
| career | Local artistic career | Trayectoria local | Trajetória local | 17 |
| work | Place-inspired work | Obra inspirada en el lugar | Obra inspirada no lugar | 4 |

Pending review · Pendientes de revisión · Em revisão — 1 rows.

Filter by curation_status (documented or pending) and curation_category. The country_iso field identifies the curated destination. It does not establish nationality. Each documented association has a curation_source URL and a curation_scope of artist or work. Work links apply only to the named work. A single primary category is recorded per row. Counts refer to records, not unique people.

ES · El territorio indica el destino de la selección. Una obra inspirada en un lugar no acredita el origen del artista. Las filas pendientes conservan la categoría, el alcance y la fuente en nulo.

PT · O território indica o destino da seleção. Uma obra inspirada em um lugar não comprova a origem do artista. Registros pendentes mantêm categoria, escopo e fonte nulos.

The daily export revisits previously released records. Exact territory and artist matches are required, plus the work title for thematic links. Unresolved identities remain pending. Sources include Wikidata and editorial references. The dataset license does not extend to third-party sources.

## 🌍 Indexed Territories & Highlighted Local Artists

| ISO | Territory (EN / ES) | Entries | Highlighted Local Artists | Sensory Earth 3D |
| :---: | :--- | :---: | :--- | :--- |
| `AF` | Afghanistan / Afganistán | 7 | Aryana Sayeed, Elaha Soroor, Naghma (Shaperai Naghma) | [Explore Music on Sensory Earth](https://spacejourney.app/earth/?country=AF&source=music) |
| `AL` | Albania / Albania | 8 | Alban Skënderaj, Bujar Qamili, Eda Zari | [Explore Music on Sensory Earth](https://spacejourney.app/earth/?country=AL&source=music) |
| `DZ` | Algeria / Argelia | 8 | Cheikha Rimitti, Djura (DjurDjura), Idir | [Explore Music on Sensory Earth](https://spacejourney.app/earth/?country=DZ&source=music) |
| `AS` | American Samoa / Samoa Americana | 5 | American Samoa Arts Council Choir, J Boog, Jerome Grey | [Explore Music on Sensory Earth](https://spacejourney.app/earth/?country=AS&source=music) |
| `AD` | Andorra / Andorra | 5 | Anonymous, Cor dels Petits Cantors d'Andorra, Marta Roure | [Explore Music on Sensory Earth](https://spacejourney.app/earth/?country=AD&source=music) |
| `AO` | Angola / Angola | 5 | Aline Frazão, Bonga (Bonga Kuenda), Lourdes Van-Dúnem | [Explore Music on Sensory Earth](https://spacejourney.app/earth/?country=AO&source=music) |
| `AQ` | Antarctica / Antártida | 5 | Andrea Polli, Cheryl E. Leonard, Douglas Quin | [Explore Music on Sensory Earth](https://spacejourney.app/earth/?country=AQ&source=music) |
| `AG` | Antigua & Barbuda / Antigua y Barbuda | 5 | Burning Flames, Claudette Peters, King Short Shirt (Sir McLean Emanuel) | [Explore Music on Sensory Earth](https://spacejourney.app/earth/?country=AG&source=music) |
| `AR` | Argentina / Argentina | 8 | Andrés Calamaro, Astor Piazzolla, Atahualpa Yupanqui | [Explore Music on Sensory Earth](https://spacejourney.app/earth/?country=AR&source=music) |
| `AM` | Armenia / Armenia | 6 | Djivan Gasparyan, Ladaniva, LOST CAPITAL | [Explore Music on Sensory Earth](https://spacejourney.app/earth/?country=AM&source=music) |
| `AW` | Aruba / Aruba | 6 | Edjean Semeleer, Jeon, Padú del Caribe (Juan Chabaya Lampe) | [Explore Music on Sensory Earth](https://spacejourney.app/earth/?country=AW&source=music) |
| `AU` | Australia / Australia | 8 | Archie Roach, Emily Wurramara, Emma Donovan | [Explore Music on Sensory Earth](https://spacejourney.app/earth/?country=AU&source=music) |
| `AT` | Austria / Austria | 6 | Conchita Wurst, Franz Schubert, Kruder & Dorfmeister | [Explore Music on Sensory Earth](https://spacejourney.app/earth/?country=AT&source=music) |
| `AZ` | Azerbaijan / Azerbaiyán | 6 | Alim Qasimov & Fargana Qasimova, Aziza Mustafa Zadeh, Dihaj (Diana Hajiyeva) | [Explore Music on Sensory Earth](https://spacejourney.app/earth/?country=AZ&source=music) |
| `BS` | Bahamas / Bahamas | 5 | Baha Men, Bodine Victoria, Exuma (Tony McKay) | [Explore Music on Sensory Earth](https://spacejourney.app/earth/?country=BS&source=music) |
| `BD` | Bangladesh / Bangladés | 7 | Arnob (Shayan Chowdhury Arnob), Ayub Bachchu (LRB), Farida Parveen | [Explore Music on Sensory Earth](https://spacejourney.app/earth/?country=BD&source=music) |
| `BB` | Barbados / Barbados | 5 | Alison Hinds, Arturo Tappin, Mighty Gabby (Anthony Carter) | [Explore Music on Sensory Earth](https://spacejourney.app/earth/?country=BB&source=music) |
| `BY` | Belarus / Bielorrusia | 5 | Ethno-Trio Troitsa, Molchat Doma, Naviband | [Explore Music on Sensory Earth](https://spacejourney.app/earth/?country=BY&source=music) |
| `BE` | Belgium / Bélgica | 6 | Angèle, Dennis Cartier, Jacques Brel | [Explore Music on Sensory Earth](https://spacejourney.app/earth/?country=BE&source=music) |

## 🔗 Connected Space Journey Open-Data Ecosystem

| Resource | Role | Link |
| :--- | :--- | :--- |
| **Sensory Earth 3D Portal** | Interactive 3D globe (218 territories, 7 languages) | [spacejourney.app/earth/](https://spacejourney.app/earth/) |
| **World Radios Cultural Index** | Companion dataset of live local radio stations | [spacejourney/sensory-earth-radios](https://huggingface.co/datasets/spacejourney/sensory-earth-radios) |
| **Public Contemplative Itineraries** | Human-paced travel routes & sensory sanctuaries | [spacejourney/sensory-public-itineraries](https://huggingface.co/datasets/spacejourney/sensory-public-itineraries) |
| **Global Sensory Impact Benchmark** | Acoustic & urban comfort benchmark (SIS v3.0) | [spacejourney/global-sensory-impact-benchmark](https://huggingface.co/datasets/spacejourney/global-sensory-impact-benchmark) |
| **Open MCP Engine (GitHub)** | Source code, tests & live Cloudflare Worker MCP | [spacelabdevteam-hub/space-journey-mcp-engine](https://github.com/spacelabdevteam-hub/space-journey-mcp-engine) |

## 💻 Quickstart: Python (`datasets`) & Zero-Download SQL (`DuckDB`)

```python
from datasets import load_dataset
ds = load_dataset("spacejourney/sensory-earth-local-artists", split="train")
print(ds[0])
```

```sql
-- Query directly from Hugging Face via DuckDB (no local download required)
SELECT country_iso, artist_name, music_family, music_subgenre, decade, canonical_earth_url
FROM read_json_auto('hf://datasets/spacejourney/sensory-earth-local-artists/data/train.jsonl')
LIMIT 10;
```

## 🤖 Connect Any AI Agent (MCP) in 30 Seconds

Connect Claude, ChatGPT, Cursor, or `smolagents` directly to the live **Space Journey MCP Engine** (`explore_sensory_earth`, `plan_contemplative_journey`, `discover_secret_haven`, `publish_itinerary_route`):

```json
{
  "mcpServers": {
    "space-journey-engine": {
      "url": "https://space-journey-engine.spacelab-mcp.workers.dev/mcp"
    }
  }
}
```

## 📚 Academic Citation (BibTeX)

```bibtex
@dataset{duque_romero_2026_sensory_earth_artists,
  author       = {Duque Romero, Daniel Adolfo and {Space Journey Studio}},
  title        = {Space Journey Sensory Earth — Local Artists Cultural Heritage Index (218 Territories)},
  year         = 2026,
  publisher    = {Hugging Face / Space Journey Studio},
  version      = {2.1.0},
  url          = {https://huggingface.co/datasets/spacejourney/sensory-earth-local-artists},
  note         = {Companion open cultural index to CERN Zenodo Benchmark DOI: 10.5281/zenodo.22756473}
}
```
