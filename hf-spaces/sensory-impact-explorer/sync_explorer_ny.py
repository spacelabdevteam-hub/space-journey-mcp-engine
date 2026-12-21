import json
import os
import urllib.request
from huggingface_hub import HfApi, CommitOperationAdd

HEADERS = {"User-Agent": "SpaceJourney-HF-Sync/1.0"}


def fetch_text(url: str) -> str:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return resp.read().decode("utf-8")


def main():
    api = HfApi(token=os.environ["HF_TOKEN"])

    html = fetch_text("https://huggingface.co/spaces/spacejourney/sensory-impact-explorer/raw/main/index.html")
    if "btn-ny" in html and "NY_DATA" in html:
        print("sensory-impact-explorer/index.html already includes New York Circuit; skipping HTML patch.")
        return

    ny_raw = json.loads(
        fetch_text("https://huggingface.co/datasets/spacejourney/new-york-sensory-impact-dataset/resolve/main/data/new-york_sensory_dataset_v1.json")
    )
    ny_clean = []
    for idx, item in enumerate(ny_raw, 1):
        ny_clean.append({
            "id": f"NYC-{idx:02d}",
            "name": item.get("name") or item.get("name_es") or f"New York Sanctuary {idx}",
            "category": item.get("category") or "Curated Sanctuary",
            "neighborhood": item.get("neighborhood") or "New York City",
            "sis_score": int(item.get("sis_score") or 90),
            "acoustic_noise_db": int(item.get("acoustic_noise_db") or 48),
            "golden_hour_window": item.get("golden_hour_window") or "07:00 - 09:00 EST",
            "canonical_url": item.get("canonical_url") or "https://spacejourney.app/en/new-york/",
            "description": (item.get("description") or item.get("description_en") or item.get("editorial_summary") or "")[:280],
        })

    ny_json = json.dumps(ny_clean, ensure_ascii=False)
    total_count = 60 + len(ny_clean)

    html = html.replace(
        "<title>The Sensory Atlas — Interactive Explorer (Rome, Paris, London & Mexico City)</title>",
        "<title>The Sensory Atlas — Interactive Explorer (Rome, Paris, London, Mexico City & New York)</title>",
    )
    html = html.replace(
        "across 60 contemplative sanctuaries in Rome, Paris, London & Mexico City.",
        f"across {total_count} contemplative sanctuaries in Rome, Paris, London, Mexico City & New York — plus our live 218-territory Sensory Earth Cultural Index.",
    )
    for nl in ("\r\n", "\n"):
        html = html.replace(
            f".city-tabs {{{nl}      display: flex;{nl}      gap: 12px;{nl}      margin-bottom: 24px;{nl}    }}",
            f".city-tabs {{{nl}      display: flex;{nl}      flex-wrap: wrap;{nl}      gap: 10px;{nl}      margin-bottom: 24px;{nl}    }}",
        )
        html = html.replace(
            f"background: linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, rgba(217, 119, 6, 0.2) 100%);{nl}      border-color: var(--amber);",
            f"background: linear-gradient(135deg, rgba(16, 185, 129, 0.22) 0%, rgba(5, 150, 105, 0.22) 100%);{nl}      border-color: var(--emerald);",
        )
    html = html.replace(
        "background: linear-gradient(135deg, #F59E0B 0%, #D97706 100%);",
        "background: linear-gradient(135deg, #10B981 0%, #059669 100%);",
    )
    html = html.replace(
        "box-shadow: 0 4px 16px rgba(245, 158, 11, 0.4);",
        "box-shadow: 0 4px 16px rgba(16, 185, 129, 0.4);",
    )

    old_links = '<a class="btn-link" href="https://huggingface.co/datasets/spacejourney/global-sensory-impact-benchmark" target="_blank" style="border-color: var(--gold); color: var(--gold);">🌍 Global Benchmark (70+)</a>'
    new_links = (
        '<a class="btn-link" href="https://huggingface.co/datasets/spacejourney/new-york-sensory-impact-dataset" target="_blank">🗽 New York</a>\n'
        f'        <a class="btn-link" href="https://huggingface.co/datasets/spacejourney/global-sensory-impact-benchmark" target="_blank" style="border-color: var(--gold); color: var(--gold);">🌍 Global Benchmark ({total_count}+)</a>\n'
        '        <a class="btn-link" href="https://spacejourney.app/earth/" target="_blank" style="border-color: var(--emerald); color: var(--emerald);">🎵 Sensory Earth 3D (218)</a>\n'
        '        <a class="btn-link" href="https://huggingface.co/datasets/spacejourney/sensory-public-itineraries" target="_blank">🧭 Public Itineraries</a>\n'
        '        <a class="btn-link" href="https://huggingface.co/spaces/spacejourney/sensory-earth-mcp" target="_blank">🤖 Live MCP Space</a>'
    )
    assert old_links in html, "old_links not found"
    html = html.replace(old_links, new_links, 1)

    old_tab = '<button class="city-btn" id="btn-cdmx" onclick="switchCity(\'cdmx\')">🦅 Mexico City Circuit (15)</button>'
    new_tab = old_tab + f'\n        <button class="city-btn" id="btn-ny" onclick="switchCity(\'ny\')">🗽 New York Circuit ({len(ny_clean)})</button>'
    assert old_tab in html, "old_tab not found"
    html = html.replace(old_tab, new_tab, 1)

    replaced_map = False
    for nl in ("\r\n", "\n"):
        old_map = f"    const cityMap = {{{nl}      rome: ROME_DATA,{nl}      paris: PARIS_DATA,{nl}      london: LONDON_DATA,{nl}      cdmx: CDMX_DATA{nl}    }};"
        if old_map in html:
            new_map = f"    const NY_DATA = {ny_json};{nl}    const cityMap = {{{nl}      rome: ROME_DATA,{nl}      paris: PARIS_DATA,{nl}      london: LONDON_DATA,{nl}      cdmx: CDMX_DATA,{nl}      ny: NY_DATA{nl}    }};"
            html = html.replace(old_map, new_map, 1)
            replaced_map = True
            break
    assert replaced_map, "cityMap block not found"
    html = html.replace("['rome', 'paris', 'london', 'cdmx'].forEach", "['rome', 'paris', 'london', 'cdmx', 'ny'].forEach")

    api.create_commit(
        repo_id="spacejourney/sensory-impact-explorer",
        repo_type="space",
        operations=[CommitOperationAdd(path_in_repo="index.html", path_or_fileobj=html.encode("utf-8"))],
        commit_message=f"feat(explorer): add New York Circuit ({len(ny_clean)} refuges), Sensory Earth & MCP quick links + Solarpunk green",
    )
    print(f"Updated sensory-impact-explorer/index.html with {len(ny_clean)} New York sanctuaries (total {total_count}).")


if __name__ == "__main__":
    main()
