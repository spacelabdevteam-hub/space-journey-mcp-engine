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

# 🎵 Space Journey — Sensory Earth Local Artists Cultural Index

Open, 7-language (`es`, `en`, `pt`, `de`, `tr`, `it`, `zh`), geospatial cultural index of local artists, canonical musical families/subgenres (`genres.json` v3.0), and decades linked to **[Space Journey Sensory Earth 3D](https://spacejourney.app/earth/)**.

- **Territories published:** `7 / 218` (automated daily alphabetical drip — strictly 1 country/day + retrospective reconciliation)
- **Entries indexed:** `43`
- **Canonical Portal:** [https://spacejourney.app/earth/](https://spacejourney.app/earth/)
- **Open MCP Server:** `https://space-journey-engine.spacelab-mcp.workers.dev/mcp` ([GitHub Repository](https://github.com/spacelabdevteam-hub/space-journey-mcp-engine))
- **Academic Benchmark DOI:** [CERN Zenodo `10.5281/zenodo.22756473`](https://doi.org/10.5281/zenodo.22756473)
- **Asymmetric Open Commons:** Raw third-party media IDs and external streaming links are intentionally excluded.
- **Cultural Preservation & Human Rights Commitment:** In territories facing restrictions on artistic freedom, gender equality, or minority heritage (including Afghanistan), Space Journey intentionally prioritizes and preserves women's voices, endangered folk traditions, and exiled musicians as living cultural memory.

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

## 💻 Load in Python

```python
from datasets import load_dataset
ds = load_dataset("spacejourney/sensory-earth-local-artists", split="train")
print(ds[0])
```
