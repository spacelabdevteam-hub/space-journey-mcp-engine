import json
import urllib.request
import gradio as gr

ARTISTS_URL = "https://huggingface.co/datasets/spacejourney/sensory-earth-local-artists/resolve/main/data/train.jsonl"
RADIOS_URL = "https://huggingface.co/datasets/spacejourney/sensory-earth-radios/resolve/main/data/train.jsonl"
ITIN_URL = "https://huggingface.co/datasets/spacejourney/sensory-public-itineraries/resolve/main/data/public_itineraries.jsonl"
DRIP_URL = "https://huggingface.co/datasets/spacejourney/sensory-earth-local-artists/resolve/main/meta/drip_state.json"

HEADERS = {"User-Agent": "SpaceJourney-HF-MCP-Space/2.0"}


def _fetch_text(url: str) -> str:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=15) as resp:
        return resp.read().decode("utf-8")


def _load_jsonl(url: str) -> list:
    try:
        raw = _fetch_text(url)
        return [json.loads(line) for line in raw.splitlines() if line.strip()]
    except Exception:
        return []


def _load_drip() -> dict:
    try:
        return json.loads(_fetch_text(DRIP_URL))
    except Exception:
        return {"published_countries": [], "total_territories": 218, "last_drip_date_utc": "unknown"}


def get_sensory_earth_live_status() -> str:
    """Return real-time live statistics for Space Journey Sensory Earth datasets (territories unlocked, local artists, world radios, and public contemplative itineraries)."""
    drip = _load_drip()
    artists = _load_jsonl(ARTISTS_URL)
    radios = _load_jsonl(RADIOS_URL)
    itins = _load_jsonl(ITIN_URL)
    published = drip.get("published_countries", [])
    total = drip.get("total_territories", 218)
    pct = round((len(published) / max(total, 1)) * 100, 1)
    return json.dumps({
        "portal": "https://spacejourney.app/earth/",
        "remote_mcp_endpoint": "https://space-journey-engine.spacelab-mcp.workers.dev/mcp",
        "zenodo_doi": "10.5281/zenodo.22756473",
        "drip_progress": f"{len(published)} / {total} territories ({pct}%)",
        "last_drip_date_utc": drip.get("last_drip_date_utc"),
        "published_iso_codes": published,
        "live_counts": {
            "local_artists_indexed": len(artists),
            "world_radios_indexed": len(radios),
            "public_itineraries_indexed": len(itins),
        },
        "datasets": {
            "local_artists": "https://huggingface.co/datasets/spacejourney/sensory-earth-local-artists",
            "world_radios": "https://huggingface.co/datasets/spacejourney/sensory-earth-radios",
            "public_itineraries": "https://huggingface.co/datasets/spacejourney/sensory-public-itineraries",
        },
    }, indent=2, ensure_ascii=False)


def explore_territory_culture(country_query: str) -> str:
    """Explore curated local artists, canonical musical genres, and live world radio stations for any unlocked territory in Space Journey Sensory Earth 3D.

    Args:
        country_query: ISO 2-letter code (e.g. 'AL', 'AF', 'DZ') or territory name in ES, EN, PT, DE, TR, IT, or ZH.
    """
    q = (country_query or "").strip().lower()
    artists = _load_jsonl(ARTISTS_URL)
    radios = _load_jsonl(RADIOS_URL)
    if not q:
        drip = _load_drip()
        return json.dumps({
            "message": "Provide a territory ISO code or name (e.g. 'AL', 'Albania', 'Afghanistan', 'DZ').",
            "currently_unlocked_territories": drip.get("published_countries", []),
            "interactive_globe": "https://spacejourney.app/earth/",
        }, indent=2, ensure_ascii=False)

    def matches(rec: dict) -> bool:
        if str(rec.get("country_iso", "")).lower() == q:
            return True
        for k in ("country_name_en", "country_name_es", "country_name_pt", "country_name_de", "country_name_tr", "country_name_it", "country_name_zh"):
            if q in str(rec.get(k, "")).lower():
                return True
        return False

    matched_artists = [
        {
            "artist": a.get("artist_name"),
            "featured_work": a.get("featured_work"),
            "family": a.get("music_family"),
            "subgenre": a.get("music_subgenre"),
            "decade": a.get("decade"),
            "summary": a.get("editorial_summary"),
            "listen_url": a.get("canonical_earth_url"),
        }
        for a in artists if matches(a)
    ]
    matched_radios = [
        {
            "station": r.get("station_name"),
            "vibe": r.get("sensory_vibe"),
            "tags": r.get("cultural_tags"),
            "language": r.get("broadcast_language"),
            "listen_url": r.get("canonical_earth_url"),
        }
        for r in radios if matches(r)
    ]
    iso = (matched_artists[0]["listen_url"].split("country=")[1].split("&")[0]
           if matched_artists and "country=" in str(matched_artists[0].get("listen_url", ""))
           else (matched_radios[0]["listen_url"].split("country=")[1].split("&")[0]
                 if matched_radios and "country=" in str(matched_radios[0].get("listen_url", ""))
                 else q.upper()))

    return json.dumps({
        "query": country_query,
        "territory_iso": iso,
        "sensory_earth_music_portal": f"https://spacejourney.app/earth/?country={iso}&source=music",
        "sensory_earth_radio_portal": f"https://spacejourney.app/earth/?country={iso}&source=radio",
        "local_artists_count": len(matched_artists),
        "local_artists": matched_artists[:12],
        "world_radios_count": len(matched_radios),
        "world_radios": matched_radios[:10],
    }, indent=2, ensure_ascii=False)


def search_contemplative_itineraries(destination_query: str) -> str:
    """Search live public contemplative travel itineraries curated on Space Journey.

    Args:
        destination_query: City, country, or keyword (e.g. 'Rome', 'Lisbon', 'Paris', 'CDMX'). Leave blank for latest routes.
    """
    q = (destination_query or "").strip().lower()
    itins = _load_jsonl(ITIN_URL)
    if q:
        filtered = [it for it in itins if q in json.dumps(it, ensure_ascii=False).lower()]
    else:
        filtered = itins

    results = [
        {
            "title": it.get("title") or it.get("route_title"),
            "destination": it.get("destination") or it.get("city"),
            "duration_days": it.get("duration_days") or it.get("days_count"),
            "language": it.get("language") or it.get("lang"),
            "public_url": it.get("public_url") or it.get("canonical_url") or "https://spacejourney.app/",
        }
        for it in filtered[:10]
    ]
    return json.dumps({
        "query": destination_query or "(latest)",
        "total_matches": len(filtered),
        "showing": len(results),
        "itineraries": results,
        "plan_custom_route_mcp": "https://space-journey-engine.spacelab-mcp.workers.dev/mcp",
    }, indent=2, ensure_ascii=False)


CUSTOM_CSS = """
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

:root {
  --sj-bg: #061212;
  --sj-surface: rgba(12, 29, 26, 0.78);
  --sj-emerald: #10B981;
  --sj-emerald-bright: #00E599;
  --sj-emerald-dark: #059669;
  --sj-gold: #E8C57D;
  --sj-text: #F3F7F5;
  --sj-muted: #9AB3AC;
}

body, .gradio-container {
  background: radial-gradient(ellipse 80% 50% at 50% -10%, rgba(16, 185, 129, 0.16) 0%, #061212 65%) !important;
  color: var(--sj-text) !important;
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif !important;
}

.gradio-container {
  max-width: 1120px !important;
  margin: 0 auto !important;
  padding: 28px 20px 56px !important;
}

.sj-hero {
  position: relative;
  border-radius: 22px;
  padding: 32px 34px;
  background: linear-gradient(145deg, rgba(11, 28, 25, 0.92) 0%, rgba(6, 18, 18, 0.96) 100%);
  backdrop-filter: blur(18px);
  overflow: hidden;
  margin-bottom: 24px;
  animation: sj-materialize 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.sj-hero::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 22px;
  padding: 1.5px;
  background: conic-gradient(from var(--sj-angle, 0deg), transparent 0deg, rgba(16,185,129,0.75) 60deg, rgba(232,197,125,0.85) 115deg, transparent 175deg, transparent 360deg);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
  animation: sj-orbit 8s linear infinite;
}

@property --sj-angle {
  syntax: '<angle>';
  initial-value: 0deg;
  inherits: false;
}

@keyframes sj-orbit {
  to { --sj-angle: 360deg; }
}

@keyframes sj-materialize {
  from { opacity: 0; filter: blur(8px); transform: scale(0.985); }
  to { opacity: 1; filter: blur(0); transform: scale(1); }
}

@keyframes sj-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(0, 229, 153, 0.6); }
  50% { box-shadow: 0 0 0 7px rgba(0, 229, 153, 0); }
}

@media (prefers-reduced-motion: reduce) {
  .sj-hero, .sj-hero::before, .sj-live-dot { animation: none !important; }
  .sj-hero::before { background: linear-gradient(135deg, #10B981, #E8C57D); }
}

.sj-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 18px;
}

.sj-brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.sj-brand img {
  height: 40px;
  width: 40px;
  border-radius: 10px;
  border: 1px solid rgba(232, 197, 125, 0.35);
  box-shadow: 0 4px 16px rgba(16, 185, 129, 0.25);
}

.sj-brand-name {
  font-family: 'Outfit', sans-serif;
  font-weight: 700;
  font-size: 1.05rem;
  letter-spacing: 0.04em;
  color: var(--sj-gold);
  text-transform: uppercase;
}

.sj-live-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 9999px;
  background: rgba(16, 185, 129, 0.12);
  border: 1px solid rgba(16, 185, 129, 0.35);
  color: var(--sj-emerald-bright);
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.sj-live-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--sj-emerald-bright);
  animation: sj-pulse 2.2s ease-in-out infinite;
}

.sj-title {
  font-family: 'Outfit', sans-serif !important;
  font-size: clamp(1.9rem, 3.6vw, 2.75rem) !important;
  font-weight: 700 !important;
  line-height: 1.15 !important;
  background: linear-gradient(135deg, #FFFFFF 0%, #E8C57D 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin: 0 0 10px 0 !important;
}

.sj-sub {
  color: var(--sj-muted);
  font-size: 1rem;
  line-height: 1.6;
  max-width: 780px;
  margin: 0 0 20px 0;
}

.sj-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.sj-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 15px;
  border-radius: 10px;
  font-size: 0.85rem;
  font-weight: 600;
  text-decoration: none !important;
  color: var(--sj-gold) !important;
  background: rgba(232, 197, 125, 0.07);
  border: 1px solid rgba(232, 197, 125, 0.25);
  transition: all 0.2s ease;
}

.sj-chip:hover {
  background: rgba(232, 197, 125, 0.16);
  border-color: var(--sj-gold);
  transform: translateY(-1px);
}

.sj-chip-primary {
  color: #041510 !important;
  background: linear-gradient(135deg, #10B981 0%, #059669 100%);
  border-color: transparent;
}

.sj-chip-primary:hover {
  background: linear-gradient(135deg, #00E599 0%, #10B981 100%);
  box-shadow: 0 6px 20px rgba(16, 185, 129, 0.35);
}

.tabs > .tab-nav {
  border-bottom: 1px solid rgba(232, 197, 125, 0.16) !important;
  gap: 8px !important;
  margin-bottom: 16px !important;
}

.tabs > .tab-nav > button {
  font-family: 'Outfit', sans-serif !important;
  font-weight: 600 !important;
  color: var(--sj-muted) !important;
  border-radius: 10px 10px 0 0 !important;
  padding: 10px 18px !important;
}

.tabs > .tab-nav > button.selected {
  color: var(--sj-emerald-bright) !important;
  border-bottom: 2px solid var(--sj-emerald) !important;
  background: rgba(16, 185, 129, 0.08) !important;
}

button.primary {
  background: linear-gradient(135deg, #10B981 0%, #059669 100%) !important;
  color: #041510 !important;
  font-family: 'Outfit', sans-serif !important;
  font-weight: 700 !important;
  border: none !important;
  border-radius: 10px !important;
  transition: all 0.2s ease !important;
}

button.primary:hover {
  background: linear-gradient(135deg, #00E599 0%, #10B981 100%) !important;
  box-shadow: 0 6px 22px rgba(16, 185, 129, 0.38) !important;
  transform: translateY(-1px);
}

button.secondary {
  background: rgba(232, 197, 125, 0.08) !important;
  color: var(--sj-gold) !important;
  border: 1px solid rgba(232, 197, 125, 0.25) !important;
  border-radius: 8px !important;
  font-weight: 600 !important;
}

textarea, input[type="text"], .cm-editor {
  background: rgba(8, 22, 20, 0.85) !important;
  border: 1px solid rgba(232, 197, 125, 0.2) !important;
  border-radius: 12px !important;
  color: var(--sj-text) !important;
  font-family: 'JetBrains Mono', monospace !important;
}

.sj-footer {
  margin-top: 28px;
  padding-top: 18px;
  border-top: 1px solid rgba(232, 197, 125, 0.14);
  text-align: center;
  color: var(--sj-muted);
  font-size: 0.84rem;
}

.sj-footer a { color: var(--sj-gold) !important; text-decoration: none; }
"""

HERO_HTML = """
<div class="sj-hero">
  <div class="sj-topbar">
    <div class="sj-brand">
      <img src="https://spacejourney.app/welcome-extension-chrome/assets/store-icon-128.png?v=34" alt="Space Journey Logo" />
      <span class="sj-brand-name">Space Journey Studio</span>
    </div>
    <div class="sj-live-pill">
      <span class="sj-live-dot"></span>
      LIVE · GRADIO MCP SERVER · 218 TERRITORIES
    </div>
  </div>
  <h1 class="sj-title">Sensory Earth Live Explorer &amp; MCP Server</h1>
  <p class="sj-sub">
    Real-time open cultural portal &amp; native Model Context Protocol (MCP) server reading directly from Hugging Face Hub datasets — zero static snapshots, always synchronized with our daily 218-territory drip across 7 languages.
  </p>
  <div class="sj-links">
    <a class="sj-chip sj-chip-primary" href="https://spacejourney.app/earth/" target="_blank">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
      Launch 3D Globe
    </a>
    <a class="sj-chip" href="https://huggingface.co/collections/spacejourney/open-acoustic-telemetry-and-contemplative-ai-standards-6af1e2d1b0f697cba8c107c4" target="_blank">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
      12-Asset HF Collection
    </a>
    <a class="sj-chip" href="https://github.com/spacelabdevteam-hub/space-journey-mcp-engine" target="_blank">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/></svg>
      GitHub MCP Engine
    </a>
    <a class="sj-chip" href="https://doi.org/10.5281/zenodo.22756473" target="_blank">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
      CERN Zenodo DOI
    </a>
  </div>
</div>
"""

FOOTER_HTML = """
<div class="sj-footer">
  Curated by <a href="https://spacejourney.app/" target="_blank">Space Journey Studio</a> under <strong>CC BY 4.0</strong> · Asymmetric Open Commons · Production Remote MCP: <code>https://space-journey-engine.spacelab-mcp.workers.dev/mcp</code>
</div>
"""

SOLARPUNK_THEME = gr.themes.Base(
    primary_hue="emerald",
    secondary_hue="amber",
    neutral_hue="slate",
    font=[gr.themes.GoogleFont("Plus Jakarta Sans"), "sans-serif"],
    font_mono=[gr.themes.GoogleFont("JetBrains Mono"), "monospace"],
).set(
    body_background_fill="#061212",
    body_background_fill_dark="#061212",
    block_background_fill="rgba(12, 29, 26, 0.72)",
    block_background_fill_dark="rgba(12, 29, 26, 0.72)",
    block_border_color="rgba(232, 197, 125, 0.18)",
    block_border_color_dark="rgba(232, 197, 125, 0.18)",
    block_label_text_color="#E8C57D",
    block_label_text_color_dark="#E8C57D",
    body_text_color="#F3F7F5",
    body_text_color_dark="#F3F7F5",
)

with gr.Blocks(theme=SOLARPUNK_THEME, css=CUSTOM_CSS, title="Space Journey — Sensory Earth Live Explorer & MCP Server") as demo:
    gr.HTML(HERO_HTML)

    with gr.Tab("Explore Territory Culture (Artists & Radios)"):
        with gr.Row():
            t_in = gr.Textbox(
                label="Territory ISO code or name (ES / EN / PT / DE / TR / IT / ZH)",
                placeholder="e.g. AL, Albania, AF, DZ, AO, AQ",
                value="AL",
                scale=4,
            )
            t_btn = gr.Button("Explore Territory", variant="primary", scale=1)
        with gr.Row():
            p_al = gr.Button("AL · Albania", variant="secondary", size="sm")
            p_af = gr.Button("AF · Afghanistan", variant="secondary", size="sm")
            p_dz = gr.Button("DZ · Algeria", variant="secondary", size="sm")
            p_ao = gr.Button("AO · Angola", variant="secondary", size="sm")
        t_out = gr.Code(label="Live Cultural Index (JSON · Real-Time from Hugging Face Hub)", language="json")
        t_btn.click(explore_territory_culture, inputs=t_in, outputs=t_out)
        p_al.click(lambda: ("AL", explore_territory_culture("AL")), outputs=[t_in, t_out])
        p_af.click(lambda: ("AF", explore_territory_culture("AF")), outputs=[t_in, t_out])
        p_dz.click(lambda: ("DZ", explore_territory_culture("DZ")), outputs=[t_in, t_out])
        p_ao.click(lambda: ("AO", explore_territory_culture("AO")), outputs=[t_in, t_out])

    with gr.Tab("Contemplative Itineraries"):
        with gr.Row():
            i_in = gr.Textbox(
                label="Destination or keyword (leave blank for latest public routes)",
                placeholder="e.g. Rome, Paris, Lisbon, CDMX",
                scale=4,
            )
            i_btn = gr.Button("Search Itineraries", variant="primary", scale=1)
        i_out = gr.Code(label="Public Contemplative Routes (JSON)", language="json")
        i_btn.click(search_contemplative_itineraries, inputs=i_in, outputs=i_out)

    with gr.Tab("Live Drip Status & MCP"):
        s_btn = gr.Button("Refresh Live Stats from Hugging Face Hub", variant="primary")
        s_out = gr.Code(label="Real-Time Ecosystem Telemetry (JSON)", language="json")
        s_btn.click(get_sensory_earth_live_status, inputs=None, outputs=s_out)
        demo.load(get_sensory_earth_live_status, inputs=None, outputs=s_out)

    gr.HTML(FOOTER_HTML)

if __name__ == "__main__":
    demo.launch(mcp_server=True)
