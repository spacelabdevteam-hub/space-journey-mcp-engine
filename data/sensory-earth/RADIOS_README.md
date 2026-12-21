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

# 📻 Space Journey — Sensory Earth World Radios Cultural Index

Open, 7-language (`es`, `en`, `pt`, `de`, `tr`, `it`, `zh`), geospatial cultural index of world radio stations curated for **[Space Journey Sensory Earth 3D](https://spacejourney.app/earth/)**.

- **Territories published:** `7 / 218` (automated daily alphabetical drip — strictly 1 country/day + retrospective updates)
- **Verified radio stations indexed:** `56`
- **Canonical Portal:** [https://spacejourney.app/earth/](https://spacejourney.app/earth/)
- **Open MCP Server:** `https://space-journey-engine.spacelab-mcp.workers.dev/mcp` ([GitHub Repository](https://github.com/spacelabdevteam-hub/space-journey-mcp-engine))
- **Academic Benchmark DOI:** [CERN Zenodo `10.5281/zenodo.22756473`](https://doi.org/10.5281/zenodo.22756473)
- **Asymmetric Open Commons:** Raw stream URLs (HLS/MP3/Icecast) are intentionally excluded.

## 🌍 Indexed Territories & Highlighted Radio Stations

| ISO | Territory (EN / ES) | Stations | Highlighted Broadcasts | Sensory Earth 3D |
| :---: | :--- | :---: | :--- | :--- |
| `AF` | Afghanistan / Afganistán | 8 | 80s Forever Radio, Al jazeera, Ambient Space | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=AF&source=radio) |
| `AL` | Albania / Albania | 8 | Albania News 24 TV, MCN Radio - Tirana 103.1 FM, My Music Radio - Tirana 97.3 FM | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=AL&source=radio) |
| `DZ` | Algeria / Argelia | 8 | 109.0 FM Christmas Kids, A ntinea Radio, Beur FM | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=DZ&source=radio) |
| `AS` | American Samoa / Samoa Americana | 8 | Christmas 356 Santa's Radio, Christmas Classics, Fm Christmas classics | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=AS&source=radio) |
| `AD` | Andorra / Andorra | 8 | Antenna Web la Vella, Antenna Web Ransol, Flaix FM Andorra | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=AD&source=radio) |
| `AO` | Angola / Angola | 8 | Absolute country, AfriRádio, Ebnézer Rádio | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=AO&source=radio) |
| `AQ` | Antarctica / Antártida | 8 | Gachi Station (Ukrainian playlist) #1, Gachi Station #1, Gachi Station #2 | [Listen on Sensory Earth](https://spacejourney.app/earth/?country=AQ&source=radio) |

## 💻 Load in Python

```python
from datasets import load_dataset
ds = load_dataset("spacejourney/sensory-earth-radios", split="train")
print(ds[0])
```
