# 🌿 Space Journey — Contemplative Travel & Sensory Impact Engine (MCP Server v3.9.5)

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.22756473.svg)](https://doi.org/10.5281/zenodo.22756473)
[![WHO Acoustic Guideline](https://img.shields.io/badge/WHO_Guideline-53_dB_Lden-006699)](https://spacejourney.app/standards/sensory-impact-score/?utm_source=github&utm_medium=readme&utm_campaign=mcp_engine)
[![Hugging Face Datasets](https://img.shields.io/badge/%F0%9F%A4%97%20Hugging%20Face-Space%20Journey%20Datasets-FFD21E)](https://huggingface.co/spacejourney)
[![MCP Protocol](https://img.shields.io/badge/MCP-2024--11--05%20Streamable%20HTTP-10B981)](https://space-journey-engine.spacelab-mcp.workers.dev/mcp)
[![Space Journey MCP connector](https://glama.ai/mcp/connectors/dev.workers.spacelab-mcp.space-journey-engine/space-journey/badges/score.svg)](https://glama.ai/mcp/connectors/dev.workers.spacelab-mcp.space-journey-engine/space-journey)
[![spacelabdevteam-hub/space-journey-mcp-engine MCP server](https://glama.ai/mcp/servers/spacelabdevteam-hub/space-journey-mcp-engine/badges/score.svg)](https://glama.ai/mcp/servers/spacelabdevteam-hub/space-journey-mcp-engine)
[![M8ven Trust Score](https://m8ven.ai/badge/mcp/spacelabdevteam-hub/space-journey-mcp-engine)](https://m8ven.ai/mcp/spacelabdevteam-hub/space-journey-mcp-engine)
[![License: MIT + CC-BY-4.0](https://img.shields.io/badge/License-MIT%20%2F%20CC--BY--4.0-E8C57D)](./LICENSE)

> **Vendor-Neutral Open Standard, Plain-Text Agent Skill & Model Context Protocol (MCP) Server for Acoustic Urban Health, Contemplative Mobility, and Open Cultural Routing.**  
> *Aligned with World Health Organization (WHO) Environmental Noise Guidelines (WHO Lden < 53 dB) · Built as a Public Digital Commons with zero vendor lock-in.*

---

## 🌍 Why This Exists (Public Digital Commons & Vendor Independence)

Conventional search engines and closed travel platforms route millions of visitors into the same hyper-congested urban bottlenecks—triggering **85+ dB acoustic fatigue**, visual saturation, and overtourism—while locking small local operators and cultural institutions inside proprietary ecosystems.

**Space Journey** introduces a **Public Digital Commons** for sensory-aware human mobility. Powered by the peer-cited **Sensory Impact Score (SIS)** ([CERN Zenodo DOI: `10.5281/zenodo.22756473`](https://doi.org/10.5281/zenodo.22756473)) and the **Kairós Sensory Routing Protocol (KRP)**, this repository delivers an **open, vendor-neutral specification** (plain Markdown `SKILL.md` + standard JSON-RPC MCP + open CC-BY-4.0 datasets) that runs equally well on **local open-weights models (Mistral, Llama, Ollama, OpenWebUI, OpenCode)** and hosted MCP clients:

1. **Acoustic, Photic & Topographic Urban Telemetry (ESA Copernicus DEM GLO-90):** Time-windowed decibel (dB), illuminance (lx), crowd-density, and European satellite elevation benchmarks across **94 curated cultural sanctuaries** in **Rome, Paris, London, Mexico City, New York, and Miami**—plus universal Kairós routing for **any city on Earth**.
2. **Kairós Directional Routing Protocol (KRP):** Automatic origin-destination disambiguation (`BOG ✈️ MAD`, `JFK ✈️ FCO`), IATA airport normalization, and great-circle flight duration estimation.
3. **227-Country Sensory Earth Integration:** Direct deep-linking into [**Sensory Earth 3D**](https://spacejourney.app/earth/?utm_source=github&utm_medium=readme&utm_campaign=mcp_engine), an open WebGL globe preserving regional musical heritage and live community radios across 227 countries and territories.
4. **Zero-Trust Privacy & GDPR by Design:** Stateless architecture, zero tracking cookies, zero personal identifiable information (PII), and full offline auditability via local Python `stdio`. Review our [Privacy Policy](https://spacejourney.app/politica-de-privacidad/?utm_source=github&utm_medium=readme&utm_campaign=mcp_engine).

---

## ⚡ Open & Vendor-Neutral Setup (Local-First, Zero Vendor Lock-In)

Because the skill specification (`.agents/skills/space-journey-travel/SKILL.md`) is plain Markdown/YAML and the reference server (`server.py`) uses standard MCP over `stdio` or Streamable HTTP, **no proprietary account, API key, or centralized package registry is required.**

### Option 1: 100% Local & Offline (Open-Weights / Ollama / Mistral / OpenWebUI / Python `stdio`)
Audit and run the open Python reference implementation locally against the bundled `public_benchmark_index_v3.json` dataset:

```bash
git clone https://github.com/spacelabdevteam-hub/space-journey-mcp-engine.git
cd space-journey-mcp-engine
python -m pip install -r requirements.txt
```

```json
{
  "mcpServers": {
    "space-journey-engine": {
      "command": "python",
      "args": ["server.py"]
    }
  }
}
```

Copy `.agents/skills/space-journey-travel/SKILL.md` directly into any open-source agent workspace (OpenCode, Continue, Goose, Antigravity, Codex, Cursor, or Claude Code) with zero external registry dependency.

### Option 2: Zero-Auth Open Remote MCP (Streamable HTTP)
Connect any MCP-compatible client directly to our public stateless endpoint:
- **Read-Only Endpoint (4 tools):** `https://space-journey-engine.spacelab-mcp.workers.dev/mcp`
- **Full Endpoint + Verified Public Route Publishing (5 tools):** `https://space-journey-engine.spacelab-mcp.workers.dev/v2/mcp`

```json
{
  "mcpServers": {
    "space-journey-engine": {
      "url": "https://space-journey-engine.spacelab-mcp.workers.dev/mcp"
    }
  }
}
```

### Option 3: Optional 1-Command Convenience Wrapper (`skills.sh` / npm)
For developers already using npm-based agent skill managers, the repository also ships universal manifests (`.agents/skills/`, `.claude-plugin/`, `.cursor-plugin/`, `.codex-plugin/`, `gemini-extension.json`, `server.json`, `llms.txt`):

```bash
npx skills add spacelabdevteam-hub/space-journey-mcp-engine
```

**No terminal? Try open demos in browser:** [Interactive Planner](https://spacejourney.app/en/itinerary-planner/?utm_source=github&utm_medium=readme&utm_campaign=mcp_engine) · [Sensory Earth 3D](https://spacejourney.app/earth/?utm_source=github&utm_medium=readme&utm_campaign=mcp_engine) · [Gradio 5 MCP Space](https://huggingface.co/spaces/spacejourney/sensory-earth-mcp) · [Claude Directory](https://claude.ai/directory/space-journey-contemplative-travel-sensory-havens) · [ChatGPT Directory](https://chatgpt.com/plugins/plugin_asdk_app_6ae814b9ec6c81919fcabd2a5a369e93)

---

## 🏛️ Civic, Cultural & Independent Ecosystem Interoperability (Breaking Proprietary Silos)

Small cultural institutions, municipalities, independent guides, and local hosts are often forced into closed proprietary platforms. **Space Journey provides an open, interoperable layer that works alongside existing tools without lock-in:**

| Ecosystem Actor | Open Use Case | Zero-Lock-In Adoption Path | Public & Civic Value |
| :--- | :--- | :--- | :--- |
| **Municipalities, DMOs & Cultural Boards** | Sustainable crowd dispersion & heritage mapping | Cite FAIR / Copernicus DEM CC-BY-4.0 datasets or embed the open-source 3D globe (`sensory-earth-globe` WordPress plugin / iframe) | Moves foot traffic away from saturated zones toward restorative urban corridors |
| **Museums & Academic Heritage Projects** | Accessible cultural context & open audio portals | Connect open-weights local LLMs (Mistral/Llama) + MCP to verified coordinates and multilingual records | Auditable cultural storytelling with zero commercial data harvesting |
| **Independent Local Tour Guides & Hosts** | Neighborhood calm-walk companions | Generate *"before & after the visit"* itineraries via MCP and share one open public URL (`spacejourney.app/ruta/?trip=...`) | Empowers independent workers without paying platform commissions |
| **Small Boutique Stays & Local Accommodations** | Pre-arrival neighborhood orientation | Add a local soundscape (`spacejourney.app/earth/`) and calm walking route alongside existing reservation systems | Replaces generic tourist flyers with verifiable, low-noise local culture |
| **Independent Travel Designers & Researchers** | Rapid verifiable itinerary prototyping | Query WHO-aligned acoustic benchmarks and light windows locally or via MCP in seconds | Cuts research friction using transparent, cited open data |
| **Citizens & Contemplative Travelers** | Everyday urban acoustic health & slow travel | Use free browser tools, open Spaces, or any local/cloud AI assistant via open MCP | Protects sensory well-being and accessibility without ad-tracking |

---

## 🛠️ Available MCP Tools (v3.9.5 Dual Architecture)

| Tool Name | Endpoint | Purpose & Output |
| :--- | :---: | :--- |
| `plan_contemplative_journey` | `/mcp`, `/v2/mcp` | **Universal Travel & Itinerary Architect.** Accepts any city worldwide (`destination`), optional `origin` for Kairós IATA flight telemetry, `days` (1–7), and `language` (`en`, `es`, `pt`). Returns high-SIS cultural experiences, catalog cards, related public routes, prefilled [Interactive Itinerary Planner](https://spacejourney.app/planificador-de-viajes/?utm_source=github&utm_medium=readme&utm_campaign=mcp_engine) URL, and verified external links. |
| `discover_secret_haven` | `/mcp`, `/v2/mcp` | **Acoustic Sanctuary Finder.** Filters curated urban refuges by maximum decibel threshold (default `55 dB`, aligned with WHO restorative thresholds) to immediately rescue travelers from crowd fatigue. |
| `explore_sensory_earth` | `/mcp`, `/v2/mcp` | **3D WebGL Globe & Cultural Heritage Portal.** Connects the user to [Sensory Earth](https://spacejourney.app/earth/?utm_source=github&utm_medium=readme&utm_campaign=mcp_engine) (227 countries, regional radio streams, and verified cultural tributes) and [The Sensory Atlas](https://spacejourney.app/play/roma-atlas/?utm_source=github&utm_medium=readme&utm_campaign=mcp_engine) isometric WebGL playable. |
| `generate_booking_card` | `/mcp`, `/v2/mcp` | **Universal Logistics & Verified Deep-Link Resolver.** Resolves external travel-logistics links (stays, activities, flights, eSIM connectivity, transfers, luggage storage, and delay compensation) with clear disclosure. |
| `publish_itinerary_route` | `/v2/mcp` | **Verified Public Route Publisher (`readOnlyHint: false`, `idempotentHint: true`).** On explicit user request, sanitizes inputs against PII, enriches cards against the catalog, publishes a deterministic shareable route (`spacejourney.app/ruta/?trip=...`), and falls back cleanly to a prefilled planner URL if verification is unavailable. |

---

## 📐 Scientific Methodology: The Sensory Impact Score (SIS)

Defined in our open technical standard ([`/standards/sensory-impact-score/`](https://spacejourney.app/standards/sensory-impact-score/?utm_source=github&utm_medium=readme&utm_campaign=mcp_engine) & [CERN Zenodo DOI `10.5281/zenodo.22756473`](https://doi.org/10.5281/zenodo.22756473)), the **Sensory Impact Score (SIS 0–100)** quantifies the restorative quality of a cultural space:

$$\text{SIS} = 100 - \left( 0.35 \cdot P_{\text{noise}}(dB) + 0.30 \cdot P_{\text{crowd}}(\rho) + 0.20 \cdot P_{\text{exertion}}(E) - 0.15 \cdot B_{\text{light}}(\text{lx}, \theta_{\odot}) \right)$$

Where:
- **$P_{\text{noise}}(dB)$:** Non-linear acoustic penalty anchored to the **WHO 53 dB Lden** threshold.
- **$P_{\text{crowd}}(\rho)$:** Pedestrian density penalty (pax/m²) derived from hourly visitation curves.
- **$P_{\text{exertion}}(E)$:** Biomechanical and thermal friction index computed using **ESA Copernicus DEM GLO-90** satellite elevation (`elevation_m`, `relative_relief_m`).
- **$B_{\text{light}}(\text{lx}, \theta_{\odot})$:** Photic harmony bonus during golden hour and architectural twilight.

| SIS Tier | Score Range | Acoustic Profile | Typical Urban Environment |
| :--- | :---: | :---: | :--- |
| **Tier S — Sanctuary** | `90 – 100` | `38 – 48 dB` | Monastic cloisters, dawn botanical gardens, hidden courtyards |
| **Tier A — Restorative** | `80 – 89` | `49 – 55 dB` | Off-peak galleries, riverside promenades, historic libraries |
| **Tier B — Balanced** | `70 – 79` | `56 – 64 dB` | Open piazzas at sunrise, architectural landmarks with timed entry |
| **Saturated (Filtered Out)** | `< 50` | `> 78 dB` | Midday tourist traps & uncurated mass-transit bottlenecks |

---

## 🏛️ The Triad of Open Well-Being Web Tools

1. **[Interactive Contemplative Planner (`spacejourney.app/planificador-de-viajes/`)](https://spacejourney.app/planificador-de-viajes/?utm_source=github&utm_medium=readme&utm_campaign=mcp_engine):** Supports `?import_itinerary=` URL hydration so any local or remote AI agent can hand off a structured multi-day itinerary in one click.
2. **[Sensory Earth 3D (`spacejourney.app/earth/`)](https://spacejourney.app/earth/?utm_source=github&utm_medium=readme&utm_campaign=mcp_engine):** Interactive WebGL globe with regional music heritage and live community radios across 227 countries.
3. **[Space Journey Trip Saver (Browser Extension)](https://spacejourney.app/extension-viajes-chrome-safari/?utm_source=github&utm_medium=readme&utm_campaign=mcp_engine):** Reduces browser-tab fatigue by organizing saved sanctuaries and trip notes locally ([Chrome Web Store](https://chromewebstore.google.com/detail/space-journey-trip-saver/dcnjofebekgknfkcahghcdbkaadgipic)).

---

## 📚 Open Datasets, Benchmarks & Academic Citation

Canonical open archives are mirrored across **GitHub + CERN Zenodo + Hugging Face** (**11 datasets, 3,000+ monthly downloads**):
- **CERN Zenodo Permanent Archive:** [`10.5281/zenodo.22756473`](https://doi.org/10.5281/zenodo.22756473)
- **Hugging Face Organization:** [huggingface.co/spacejourney](https://huggingface.co/spacejourney)
  - [`spacejourney/cultural-grounding-benchmark`](https://huggingface.co/datasets/spacejourney/cultural-grounding-benchmark) · [Live Gradio 5 Leaderboard](https://huggingface.co/spaces/spacejourney/cultural-grounding-leaderboard)
  - [`spacejourney/sensory-earth-local-artists`](https://huggingface.co/datasets/spacejourney/sensory-earth-local-artists) · [`spacejourney/sensory-earth-radios`](https://huggingface.co/datasets/spacejourney/sensory-earth-radios) · [Live MCP Space](https://huggingface.co/spaces/spacejourney/sensory-earth-mcp)
  - City Benchmarks: [`rome`](https://huggingface.co/datasets/spacejourney/rome-sensory-impact-dataset) · [`paris`](https://huggingface.co/datasets/spacejourney/paris-sensory-impact-dataset) · [`cdmx`](https://huggingface.co/datasets/spacejourney/cdmx-sensory-impact-dataset) · [`london`](https://huggingface.co/datasets/spacejourney/london-sensory-impact-dataset) · [`new-york`](https://huggingface.co/datasets/spacejourney/new-york-sensory-impact-dataset)
- **WebGL Playable Prototype:** [`the-sensory-atlas-prototype`](https://github.com/spacelabdevteam-hub/the-sensory-atlas-prototype) ([Live Demo](https://spacejourney.app/play/roma-atlas/?utm_source=github&utm_medium=readme&utm_campaign=mcp_engine))

### BibTeX Citation

```bibtex
@dataset{duque_romero_2026_sis,
  author       = {Duque Romero, Daniel Adolfo and {Space Journey Research Lab}},
  title        = {{The Sensory Impact Score (SIS): An Open Acoustic, Photic, and Crowd-Density Benchmark for Contemplative Urban Mobility}},
  year         = 2026,
  publisher    = {Zenodo / CERN},
  version      = {3.0.0},
  doi          = {10.5281/zenodo.22756473},
  url          = {https://doi.org/10.5281/zenodo.22756473}
}
```

## Reproducible Verification and Credentials

Install Python 3.11+ and Node.js 22+, then run:

```sh
python -m pip install -r requirements.txt
npm test
```

The suite exercises all five named tools in both implementations without real WordPress writes, plus malformed HTTP requests and an actual Python stdio initialization/discovery exchange. CI runs the same checks on pushes and PRs.

For route publication, set `SPACE_JOURNEY_SYNC_TOKEN` (or `SJ_SYNC_TOKEN`) as a Cloudflare secret binding or Python environment variable. No publication occurs without that credential, and requests are strictly pinned to `https://spacejourney.app/wp-json/sj/v1/sync-trip`. Read [SECURITY.md](SECURITY.md) before migrating.

M8ven assesses code, execution and adoption independently. Passing this suite is evidence for verification, not a promise of a particular trust score. This repository documentation makes no grant-funding or eligibility claim.

---

## 🆕 Releases, Live MCP Space & Open-Science Companions

- **Latest Release:** [v2.1.0 — Autonomous 218-Territory Drip, SIS v2.0 Sync & Gradio 5 MCP Space](https://github.com/spacelabdevteam-hub/space-journey-mcp-engine/releases/tag/v2.1.0)
- **Live Gradio 5 Native MCP Space:** [spacejourney/sensory-earth-mcp](https://huggingface.co/spaces/spacejourney/sensory-earth-mcp)
- **Peer Review & Community:** [GitHub Discussions](https://github.com/spacelabdevteam-hub/space-journey-mcp-engine/discussions)
- **Companion Open-Data Repos:** [sensory-impact-score-datasets (v2.0.0)](https://github.com/spacelabdevteam-hub/sensory-impact-score-datasets) · [cultural-grounding-benchmark (v0.1.0)](https://github.com/spacelabdevteam-hub/cultural-grounding-benchmark) · [the-sensory-atlas-prototype](https://github.com/spacelabdevteam-hub/the-sensory-atlas-prototype) · [editorial-travel-guides](https://github.com/spacelabdevteam-hub/editorial-travel-guides)
