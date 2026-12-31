# Reproducible Offline Evaluation Suite (`eval/`)

This directory provides a deterministic, zero-dependency, **100 % air-gapped offline evaluation suite** for `space-journey-mcp-engine`.

## Run Locally (Zero External Network Required)

```bash
SPACE_JOURNEY_OFFLINE=1 python eval/run_mcp_eval.py --strict
```

Optional JSON report export:

```bash
SPACE_JOURNEY_OFFLINE=1 python eval/run_mcp_eval.py --strict --json-out eval/latest_report.json
```

## What It Evaluates (18 Multilingual Cases · ES / EN / PT)

1. **`kairos_iata_routing` (6 cases):** Origin-destination disambiguation across ES/EN/PT queries and great-circle IATA flight duration bounds (`BOG→MAD`, `JFK→FCO`, `GRU→CDG`, `LHR→MEX`, `MIA→LHR`).
2. **`who_acoustic_sanctuary` (5 cases):** Curated urban sanctuary retrieval across Rome, Paris, London, CDMX, and New York verifying numeric geospatial coordinates, canonical URLs, and acoustic bounds.
3. **`air_gapped_offline` (4 cases):** Hard-blocks `urllib.request.urlopen` while running `plan_contemplative_journey` and `explore_sensory_earth` under `SPACE_JOURNEY_OFFLINE=1`, proving core MCP functionality works with zero external service dependency.
4. **`universal_city_resilience` (3 cases):** Non-catalog global city fallbacks (`Kyoto`, `Lisbon`, `Barcelona`) and sub-50 ms local p95 latency.

## Companion LLM Evaluation Benchmark (380 Questions · 13 Models)

For multi-model LLM hallucination, citation fidelity, and route integrity benchmarking across 13 cloud and local Ollama models, see our companion open repository:
- **GitHub:** [`spacelabdevteam-hub/cultural-grounding-benchmark`](https://github.com/spacelabdevteam-hub/cultural-grounding-benchmark)
- **Live Gradio 5 Leaderboard:** [`spacejourney/cultural-grounding-leaderboard`](https://huggingface.co/spaces/spacejourney/cultural-grounding-leaderboard)
