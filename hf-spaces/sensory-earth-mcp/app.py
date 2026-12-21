import json
import urllib.request
import gradio as gr

ARTISTS_URL = "https://huggingface.co/datasets/spacejourney/sensory-earth-local-artists/resolve/main/data/train.jsonl"
RADIOS_URL = "https://huggingface.co/datasets/spacejourney/sensory-earth-radios/resolve/main/data/train.jsonl"
ITIN_URL = "https://huggingface.co/datasets/spacejourney/sensory-public-itineraries/resolve/main/data/public_itineraries.jsonl"
DRIP_URL = "https://huggingface.co/datasets/spacejourney/sensory-earth-local-artists/resolve/main/meta/drip_state.json"

HEADERS = {"User-Agent": "SpaceJourney-HF-MCP-Space/1.0"}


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
        filtered = [
            it for it in itins
            if q in json.dumps(it, ensure_ascii=False).lower()
        ]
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


SOLARPUNK_THEME = gr.themes.Soft(
    primary_hue="emerald",
    secondary_hue="amber",
    neutral_hue="slate",
)

with gr.Blocks(theme=SOLARPUNK_THEME, title="Space Journey — Sensory Earth Live Explorer & MCP Server") as demo:
    gr.Markdown(
        """
        # 🌿 Space Journey — Sensory Earth Live Explorer & MCP Server
        **Real-time open cultural portal & native Gradio MCP Server** reading live from Hugging Face Hub datasets — zero static snapshots, always in sync with our daily 218-territory drip.

        - 🌍 **Interactive 3D Globe:** [spacejourney.app/earth/](https://spacejourney.app/earth/)
        - 🤖 **Production Remote MCP Server:** `https://space-journey-engine.spacelab-mcp.workers.dev/mcp`
        - 📚 **CERN Zenodo Benchmark:** [DOI 10.5281/zenodo.22756473](https://doi.org/10.5281/zenodo.22756473)
        """
    )

    with gr.Tab("🎵 Explore Territory Culture (Artists & Radios)"):
        t_in = gr.Textbox(label="Territory ISO code or name (7 languages)", placeholder="e.g. AL, Albania, AF, DZ, AO", value="AL")
        t_btn = gr.Button("Explore Territory", variant="primary")
        t_out = gr.Code(label="Live Cultural Index (JSON)", language="json")
        t_btn.click(explore_territory_culture, inputs=t_in, outputs=t_out)

    with gr.Tab("🧭 Contemplative Itineraries"):
        i_in = gr.Textbox(label="Destination or keyword (blank = latest)", placeholder="e.g. Rome, Paris, Lisbon, CDMX")
        i_btn = gr.Button("Search Itineraries", variant="primary")
        i_out = gr.Code(label="Public Contemplative Routes (JSON)", language="json")
        i_btn.click(search_contemplative_itineraries, inputs=i_in, outputs=i_out)

    with gr.Tab("📡 Live Drip Status"):
        s_btn = gr.Button("Refresh Live Stats from Hugging Face Hub", variant="primary")
        s_out = gr.Code(label="Real-Time Ecosystem Status (JSON)", language="json")
        s_btn.click(get_sensory_earth_live_status, inputs=None, outputs=s_out)
        demo.load(get_sensory_earth_live_status, inputs=None, outputs=s_out)

if __name__ == "__main__":
    demo.launch(mcp_server=True)
