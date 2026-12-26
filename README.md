# 🌿 Space Journey — Contemplative Travel & Sensory Impact Engine (MCP Server v3.9.5)

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.22756473.svg)](https://doi.org/10.5281/zenodo.22756473)
[![WHO Acoustic Guideline](https://img.shields.io/badge/WHO_Guideline-53_dB_Lden-006699)](https://spacejourney.app/standards/sensory-impact-score/)
[![Hugging Face Datasets](https://img.shields.io/badge/%F0%9F%A4%97%20Hugging%20Face-Space%20Journey%20Datasets-FFD21E)](https://huggingface.co/spacejourney)
[![MCP Protocol](https://img.shields.io/badge/MCP-2024--11--05%20Streamable%20HTTP-10B981)](https://space-journey-engine.spacelab-mcp.workers.dev/mcp)
[![Space Journey MCP connector](https://glama.ai/mcp/connectors/dev.workers.spacelab-mcp.space-journey-engine/space-journey/badges/score.svg)](https://glama.ai/mcp/connectors/dev.workers.spacelab-mcp.space-journey-engine/space-journey)
[![spacelabdevteam-hub/space-journey-mcp-engine MCP server](https://glama.ai/mcp/servers/spacelabdevteam-hub/space-journey-mcp-engine/badges/score.svg)](https://glama.ai/mcp/servers/spacelabdevteam-hub/space-journey-mcp-engine)
[![M8ven Trust Score](https://m8ven.ai/badge/mcp/spacelabdevteam-hub/space-journey-mcp-engine)](https://m8ven.ai/mcp/spacelabdevteam-hub/space-journey-mcp-engine)
[![License: MIT + CC-BY-4.0](https://img.shields.io/badge/License-MIT%20%2F%20CC--BY--4.0-E8C57D)](./LICENSE)

> **The Open Standard & Model Context Protocol (MCP) Server for Acoustic Urban Health, Contemplative Travel, and Low-Density Cultural Routing.**  
> *Aligned with World Health Organization (WHO) Environmental Noise Guidelines (WHO Lden < 53 dB).*

---

## 🌍 Why This Exists (Public Digital Commons & Open Interoperability)

Conventional search engines and LLM travel assistants route millions of travelers into the same hyper-congested urban bottlenecks—triggering **85+ dB acoustic fatigue**, visual saturation, and urban overtourism.

**Space Journey** introduces a **Public Digital Commons** for sensory-aware human mobility. Powered by the peer-cited **Sensory Impact Score (SIS)** ([DOI: `10.5281/zenodo.22756473`](https://doi.org/10.5281/zenodo.22756473)) and the **Kairós Sensory Routing Protocol (KRP)**, this MCP Server equips any AI Agent (Claude, OpenWebUI, Llama, Mistral, DeepSeek, Cursor, Gemini) with:

1. **Acoustic, Photic & Topographic Urban Telemetry (ESA Copernicus DEM GLO-90):** Real-time and time-windowed decibel (dB), illuminance (lx), crowd-density, and satellite elevation/biomechanical exertion benchmarks across **94 curated cultural sanctuaries** in **Rome, Paris, London, Mexico City, New York, and Miami**—plus universal Kairós routing for **any city on Earth**.
2. **Kairós Directional Routing Protocol (KRP):** Automatic origin-destination disambiguation (`BOG ✈️ MAD`, `JFK ✈️ FCO`), IATA airport normalization, and great-circle flight duration estimation.
3. **227-Country Sensory Earth Integration:** Direct deep-linking into [**Sensory Earth 3D**](https://spacejourney.app/sensory-earth/), an open WebGL globe preserving regional musical heritage and cultural dedications across 227 countries and territories.
4. **Zero-Trust Privacy & GDPR by Design:** Stateless MCP architecture. Zero personal identifiable information (PII), zero tracking cookies, and full interoperability with local and open-weights LLMs. Review our full [Privacy Policy](https://spacejourney.app/politica-de-privacidad/).

---

## ⚡ Quickstart: Connect in 15 Seconds (Zero-Auth Remote MCP)

You do **not** need API keys or local database setup to use the full engine. Connect any MCP-compatible client directly to our high-availability Streamable HTTP endpoint:

- **Live Open MCP Endpoint — Read-Only (v1, Streamable HTTP):** `https://space-journey-engine.spacelab-mcp.workers.dev/mcp` (4 strictly read-only tools)
- **Live Open MCP Endpoint — Full Suite with Verified Public Route Publishing (v2, Streamable HTTP):** `https://space-journey-engine.spacelab-mcp.workers.dev/v2/mcp` (adds `publish_itinerary_route` with anti-PII filtering, live catalog card enrichment, post-publish verification, and prefilled planner fallback)
- **Client Interoperability:** Works with open-weights/local runners (Python `stdio`, OpenWebUI, Ollama/Llama/Mistral, Cline) as well as hosted MCP directories ([Claude Directory](https://claude.ai/directory/space-journey-contemplative-travel-sensory-havens), [ChatGPT Directory](https://chatgpt.com/plugins/plugin_asdk_app_6ae814b9ec6c81919fcabd2a5a369e93)).

### Option A: Claude Desktop / Cursor / Windsurf / Cline (`mcp_config.json`)

```json
{
  "mcpServers": {
    "space-journey-engine": {
      "url": "https://space-journey-engine.spacelab-mcp.workers.dev/mcp"
    }
  }
}
```

### Option B: Local Stdio Execution (Thin Benchmark Mode)

If you are developing offline or auditing the open Python reference implementation with the local `public_benchmark_index_v3.json` dataset:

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

---

## 🛠️ Available MCP Tools (v3.9.5 Dual Architecture)

| Tool Name | Endpoint | Purpose & Output |
| :--- | :---: | :--- |
| `plan_contemplative_journey` | `/mcp`, `/v2/mcp` | **Universal Travel & Itinerary Architect.** Accepts any city worldwide (`destination`), optional `origin` for Kairós IATA flight telemetry, `days` (1–7), and `language` (`en`, `es`, `pt`). Returns high-SIS cultural experiences, live WordPress catalog cards, related public routes, prefilled [Interactive Itinerary Planner](https://spacejourney.app/planificador-de-viajes/) URL, and verified external links. |
| `discover_secret_haven` | `/mcp`, `/v2/mcp` | **Acoustic Sanctuary Finder.** Filters curated urban refuges by maximum decibel threshold (default `55 dB`, aligned with WHO restorative thresholds) to immediately rescue travelers from crowd fatigue. |
| `explore_sensory_earth` | `/mcp`, `/v2/mcp` | **3D WebGL Globe & Cultural Heritage Portal.** Connects the user to [Sensory Earth](https://spacejourney.app/sensory-earth/) (227 countries, background musical radio, and verified cultural tributes) and [The Sensory Atlas](https://spacejourney.app/play/roma-atlas/) isometric WebGL playable. |
| `generate_booking_card` | `/mcp`, `/v2/mcp` | **Universal Logistics & Verified Deep-Link Resolver.** Resolves external booking and travel-logistics links (stays, activities, flights, eSIM connectivity, transfers, luggage storage, and delay compensation) with clear affiliate disclosure. |
| `publish_itinerary_route` | `/v2/mcp` | **Verified Public Route Publisher (`readOnlyHint: false`, `idempotentHint: true`).** On explicit traveler request, sanitizes inputs against PII, enriches cards against the live Space Journey catalog, publishes a deterministic shareable route (`spacejourney.app/ruta/?trip=...`), and falls back cleanly to a prefilled planner URL if verification is unavailable. |

---

## 📐 Scientific Methodology: The Sensory Impact Score (SIS)

Defined in our open technical standard ([`/standards/sensory-impact-score/`](https://spacejourney.app/standards/sensory-impact-score/) & [CERN Zenodo DOI `10.5281/zenodo.22756473`](https://doi.org/10.5281/zenodo.22756473)), the **Sensory Impact Score (SIS 0–100)** quantifies the restorative quality of a cultural space:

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

## 🏛️ The Triad of Zero-Friction Well-Being Tools

Every response generated by this MCP server empowers the traveler through three open web tools:

1. **[Interactive Contemplative Planner (`spacejourney.app/planificador-de-viajes/`)](https://spacejourney.app/planificador-de-viajes/):** Supports `?import_itinerary=` URL hydration so AI Agents can build a complete multi-day itinerary and hand it off to the user in a single click—plus the **Explorador Cósmico** gamification badge system.
2. **[Sensory Earth 3D (`spacejourney.app/sensory-earth/`)](https://spacejourney.app/sensory-earth/):** Interactive 3D globe with continuous background regional music across 227 countries.
3. **[Space Journey Trip Saver (Browser Extension)](https://spacejourney.app/extension-viajes-chrome-safari/):** Eliminates "40-open-tabs fatigue" by unifying saved sanctuaries and bookings in a calm Solarpunk workspace ([Chrome Web Store](https://chromewebstore.google.com/detail/space-journey-trip-saver/dcnjofebekgknfkcahghcdbkaadgipic)).

---

## 🤖 AI Concierge Channels & Official MCP Connectors

Experience the Space Journey sensory routing engine across our native assistants and verified MCP directories:

[![Juno AI Assistant](https://img.shields.io/badge/Juno_AI-Native_Journey_Assistant-10B981?style=for-the-badge)](https://spacejourney.app/juno-ai-journey-assistant/)
[![WhatsApp Concierge AI](https://img.shields.io/badge/WhatsApp_Concierge-Interactive_Routes-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)](https://wa.me/15168815121?text=Hi%20Space%20Journey%2C%20I%20would%20like%20to%20plan%20a%20contemplative%20trip.)
[![Claude MCP Directory](https://img.shields.io/badge/Claude-Official_MCP_Connector-D97757?style=for-the-badge&logo=anthropic&logoColor=white)](https://claude.ai/directory/space-journey-contemplative-travel-sensory-havens)
[![ChatGPT Plugin Directory](https://img.shields.io/badge/ChatGPT-Official_MCP_Plugin-10A37F?style=for-the-badge&logo=openai&logoColor=white)](https://chatgpt.com/plugins/plugin_asdk_app_6ae814b9ec6c81919fcabd2a5a369e93)
[![AI Travel Superpowers](https://img.shields.io/badge/Space_Journey-AI_Travel_Superpowers-E8C57D?style=for-the-badge)](https://spacejourney.app/en/ai-superpowers/)

1. **[Juno AI (Space Journey Native Assistant)](https://spacejourney.app/juno-ai-journey-assistant/):** Our flagship conversational travel companion with voice interaction, curated catalog cards, and confirmed public route creation.
2. **[WhatsApp Concierge AI](https://wa.me/15168815121?text=Hi%20Space%20Journey%2C%20I%20would%20like%20to%20plan%20a%20contemplative%20trip.):** Direct conversational trip planning and verified interactive route links delivered straight to WhatsApp in ES, EN, and PT.
3. **[Claude Official MCP Connector](https://claude.ai/directory/space-journey-contemplative-travel-sensory-havens) & [ChatGPT Official Plugin](https://chatgpt.com/plugins/plugin_asdk_app_6ae814b9ec6c81919fcabd2a5a369e93):** Zero-auth Streamable HTTP connectors powered by this repository's dual `/mcp` and `/v2/mcp` endpoints.
4. **[AI Travel Superpowers](https://spacejourney.app/en/ai-superpowers/)** ([Versión en Español](https://spacejourney.app/superpoderes-ia/))**:** Full overview of how Space Journey connects AI assistants, MCP tools, and contemplative travel planning into one zero-friction workflow.

---

## 📚 Open Datasets & Academic Citation

Explore our city-level Parquet datasets and interactive explorers on Hugging Face:
- 🤗 **Organization:** [huggingface.co/spacejourney](https://huggingface.co/spacejourney)
  - [`spacejourney/rome-sensory-impact-dataset`](https://huggingface.co/datasets/spacejourney/rome-sensory-impact-dataset)
  - [`spacejourney/paris-sensory-impact-dataset`](https://huggingface.co/datasets/spacejourney/paris-sensory-impact-dataset)
  - [`spacejourney/cdmx-sensory-impact-dataset`](https://huggingface.co/datasets/spacejourney/cdmx-sensory-impact-dataset)
  - Interactive Space: [`spacejourney/sensory-impact-explorer`](https://huggingface.co/spaces/spacejourney/sensory-impact-explorer)
- 🎮 **WebGL Playable Prototype:** [The Sensory Atlas: Roma](https://github.com/spacelabdevteam-hub/the-sensory-atlas-prototype) ([Live Demo](https://spacejourney.app/play/roma-atlas/))
- 🎨 **Solarpunk UX Case Study:** [Behance Showcase](https://www.behance.net/gallery/255668901/Space-Journey-Solarpunk-UX-Itinerary-Planner)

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



## Reproducible verification and publishing credentials

Install Python 3.11+ and Node.js 22+, then run:

```sh
python -m pip install -r requirements.txt
npm test
```

The suite exercises all five named tools in both implementations without real
WordPress writes, plus malformed HTTP requests and an actual Python stdio
initialization/discovery exchange. CI runs the same checks on pushes and PRs.
The public benchmark works without the private literary catalog.

For route publication, set `SPACE_JOURNEY_SYNC_TOKEN` (or `SJ_SYNC_TOKEN`) as a Cloudflare secret binding or
Python environment variable. No publication occurs without that credential, and requests are strictly pinned to `https://spacejourney.app/wp-json/sj/v1/sync-trip`.
Read [SECURITY.md](SECURITY.md) before migrating: the old committed credential
must be revoked on the receiver and replaced in the running deployment together.
Repository tests do not deploy the Worker or alter production WordPress.

M8ven assesses code, execution and adoption independently. Passing this suite
is evidence for verification, not a promise of a particular trust score.

---

## 🆕 Release `v2.1.0`, Live Gradio 5 MCP Space & Community

- **Latest Release:** [v2.1.0 — Autonomous 218-Territory Drip, SIS v2.0 Sync & Gradio 5 MCP Space](https://github.com/spacelabdevteam-hub/space-journey-mcp-engine/releases/tag/v2.1.0)
- **Live Gradio 5 Native MCP Space:** [spacejourney/sensory-earth-mcp](https://huggingface.co/spaces/spacejourney/sensory-earth-mcp)
- **Community & Show-and-Tell:** [GitHub Discussions](https://github.com/spacelabdevteam-hub/space-journey-mcp-engine/discussions)
- **Official Hugging Face Collection (14 Assets):** [Open Acoustic Telemetry & Contemplative AI Standards](https://huggingface.co/collections/spacejourney/open-acoustic-telemetry-and-contemplative-ai-standards-6af1e2d1b0f697cba8c107c4)
- **Companion Repos:** [sensory-impact-score-datasets (v2.0.0)](https://github.com/spacelabdevteam-hub/sensory-impact-score-datasets) · [cultural-grounding-benchmark (v0.1.0)](https://github.com/spacelabdevteam-hub/cultural-grounding-benchmark)
