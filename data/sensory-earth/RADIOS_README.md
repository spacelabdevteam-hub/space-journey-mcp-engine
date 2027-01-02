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

> **No Python required — listen & embed in 10 seconds:** [Sensory Earth Live MCP Space](https://huggingface.co/spaces/spacejourney/sensory-earth-mcp) · [Launch 3D Globe (`spacejourney.app/earth/`)](https://spacejourney.app/earth/?utm_source=huggingface&utm_medium=dataset_card&utm_campaign=hf_earth_radios) · [Open MCP & Local Skill (`space-journey-mcp-engine`)](https://github.com/spacelabdevteam-hub/space-journey-mcp-engine)

# 📻 Space Journey — Sensory Earth World Radios Cultural Index

Open, 7-language (`es`, `en`, `pt`, `de`, `tr`, `it`, `zh`), geospatial cultural index of world radio stations curated for **[Space Journey Sensory Earth 3D](https://spacejourney.app/earth/)**.

- **Territories scheduled to date:** `19 / 218` (automated daily alphabetical drip — 1 territory per UTC day with automatic catch-up + retrospective updates)
- **Territories with stations:** 18. Coordinates are territory centroids, not transmitter locations.
- **Radio stations indexed:** `135`
- **Canonical Portal:** [https://spacejourney.app/earth/](https://spacejourney.app/earth/)
- **Open MCP Server:** `https://space-journey-engine.spacelab-mcp.workers.dev/mcp` ([GitHub Repository](https://github.com/spacelabdevteam-hub/space-journey-mcp-engine))
- **Related SIS Methodology DOI:** [CERN Zenodo `10.5281/zenodo.22756473`](https://doi.org/10.5281/zenodo.22756473) *(Rome SIS pilot study; dedicated Sensory Earth DOI pending)*
- **Asymmetric Open Commons:** Raw stream URLs (HLS/MP3/Icecast) are intentionally excluded.

## 🌍 Indexed Territories & Highlighted Radio Stations

| ISO | Territory (EN / ES) | Stations | Highlighted Broadcasts | Sensory Earth 3D |
| :---: | :--- | :---: | :--- | :--- |
| `AF` | Afghanistan / Afganistán | 8 | 80s Forever Radio, Al jazeera, Ambient Space | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=AF&source=radio) |
| `AL` | Albania / Albania | 8 | Albania News 24 TV, MCN Radio - Tirana 103.1 FM, My Music Radio - Tirana 97.3 FM | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=AL&source=radio) |
| `DZ` | Algeria / Argelia | 8 | 109.0 FM Christmas Kids, A ntinea Radio, Beur FM | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=DZ&source=radio) |
| `AS` | American Samoa / Samoa Americana | 1 | S1lhoutte - Rock FM | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=AS&source=radio) |
| `AD` | Andorra / Andorra | 8 | Antenna Web la Vella, Antenna Web Ransol, Flaix FM Andorra | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=AD&source=radio) |
| `AO` | Angola / Angola | 8 | Absolute country, AfriRádio, Ebnézer Rádio | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=AO&source=radio) |
| `AQ` | Antarctica / Antártida | 0 | Withheld pending independent verification | — |
| `AG` | Antigua & Barbuda / Antigua y Barbuda | 6 | Antigua Observer Radio 91.1 St. John's, Caribbean Radio Lighthouse, Flava FM 100.7 | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=AG&source=radio) |
| `AR` | Argentina / Argentina | 8 | Aspen 102.3, El Destape Radio, Futurock FM | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=AR&source=radio) |
| `AM` | Armenia / Armenia | 8 | Armenian Bible Study Radio, Armenian Christian Radio - Bashde Radio, Armenian Gospel Radio | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=AM&source=radio) |
| `AW` | Aruba / Aruba | 8 | AW Oranjestad, Canal90 FM, Fresh FM 1043 | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=AW&source=radio) |
| `AU` | Australia / Australia | 8 | 2GB - Sydney - 873 AM (MP3), 4BC - Brisbane - 882 AM (MP3), 80s 90s Super Pop Hits | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=AU&source=radio) |
| `AT` | Austria / Austria | 8 | Arabella wien, FM4 \| ORF \| HQ, Ö1 \| ORF \| HQ | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=AT&source=radio) |
| `AZ` | Azerbaijan / Azerbaiyán | 8 | Araz fm 103.3, AutoLife Azerbaijan, AutoLife Radio Azerbaijan | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=AZ&source=radio) |
| `BS` | Bahamas / Bahamas | 8 | 103 The Beat, AW Freeport, Bahamianor Nuttin 92.5 FM | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=BS&source=radio) |
| `BD` | Bangladesh / Bangladés | 8 | Dhaka FM, Dhaka FM 90.4, Jago FM 94.4 | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=BD&source=radio) |
| `BB` | Barbados / Barbados | 8 | 98.1 The One, CBC 94.7 FM, HOTT 95.3FM | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=BB&source=radio) |
| `BY` | Belarus / Bielorrusia | 8 | Народное Радио, Новое радио - Fresh, Новое радио - MegaMix | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=BY&source=radio) |
| `BE` | Belgium / Bélgica | 8 | JOE BE, Nostalgie Vlaanderen, Qmusic | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=BE&source=radio) |

## 🔗 Connected Space Journey Open-Data Ecosystem

| Resource | Role | Link |
| :--- | :--- | :--- |
| **Sensory Earth 3D Portal** | Interactive 3D globe (218 territories, 7 languages) | [spacejourney.app/earth/](https://spacejourney.app/earth/) |
| **Local Artists Cultural Index** | Companion dataset of 1,116+ curated local artists | [spacejourney/sensory-earth-local-artists](https://huggingface.co/datasets/spacejourney/sensory-earth-local-artists) |
| **Public Contemplative Itineraries** | Human-paced travel routes & sensory sanctuaries | [spacejourney/sensory-public-itineraries](https://huggingface.co/datasets/spacejourney/sensory-public-itineraries) |
| **Global Sensory Impact Benchmark** | Acoustic & urban comfort benchmark (SIS v3.0) | [spacejourney/global-sensory-impact-benchmark](https://huggingface.co/datasets/spacejourney/global-sensory-impact-benchmark) |
| **Open MCP Engine (GitHub)** | Source code, tests & live Cloudflare Worker MCP | [spacelabdevteam-hub/space-journey-mcp-engine](https://github.com/spacelabdevteam-hub/space-journey-mcp-engine) |

## 💻 Quickstart: Python (`datasets`) & Zero-Download SQL (`DuckDB`)

```python
from datasets import load_dataset
ds = load_dataset("spacejourney/sensory-earth-radios", split="train")
print(ds[0])
```

```sql
-- Query directly from Hugging Face via DuckDB (no local download required)
SELECT country_iso, station_name, sensory_vibe, canonical_earth_url
FROM read_json_auto('hf://datasets/spacejourney/sensory-earth-radios/data/train.jsonl')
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
@dataset{duque_romero_2026_sensory_earth_radios,
  author       = {Duque Romero, Daniel Adolfo and {Space Journey Studio}},
  title        = {Space Journey Sensory Earth — World Radios Cultural Index (218 Territories)},
  year         = 2026,
  publisher    = {Hugging Face / Space Journey Studio},
  version      = {2.1.0},
  url          = {https://huggingface.co/datasets/spacejourney/sensory-earth-radios},
  note         = {Companion open cultural index to CERN Zenodo Benchmark DOI: 10.5281/zenodo.22756473}
}
```
