import os
import urllib.request
from huggingface_hub import HfApi, CommitOperationAdd

HEADERS = {"User-Agent": "SpaceJourney-HF-Sync/2.0"}


def fetch_text(url: str) -> str:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return resp.read().decode("utf-8")


LUXURY_CSS_BLOCK = """
    /* === Space Journey Solarpunk Luxury & PSM Upgrade === */
    :root {
      --amber: #10B981;
      --accent: #059669;
    }
    .sj-brand-header {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 14px;
    }
    .sj-brand-header img {
      height: 40px;
      width: 40px;
      border-radius: 10px;
      border: 1px solid rgba(232, 197, 125, 0.35);
      box-shadow: 0 4px 18px rgba(16, 185, 129, 0.28);
    }
    .badge-pill {
      background: rgba(16, 185, 129, 0.12) !important;
      border: 1px solid rgba(16, 185, 129, 0.38) !important;
      color: #00E599 !important;
    }
    .sj-pulse-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #00E599;
      display: inline-block;
      animation: sj-dot-pulse 2.2s ease-in-out infinite;
    }
    .card-id {
      color: #E8C57D !important;
      background: rgba(232, 197, 125, 0.12) !important;
      border: 1px solid rgba(232, 197, 125, 0.25);
    }
    .control-panel {
      position: relative;
      overflow: hidden;
      animation: sj-materialize 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .control-panel::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: 16px;
      padding: 1.5px;
      background: conic-gradient(from var(--sj-angle, 0deg), transparent 0deg, rgba(16,185,129,0.7) 55deg, rgba(232,197,125,0.8) 110deg, transparent 170deg, transparent 360deg);
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask-composite: exclude;
      pointer-events: none;
      animation: sj-orbit 9s linear infinite;
    }
    .card {
      transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.25s ease, box-shadow 0.25s ease !important;
    }
    .card:hover {
      transform: translateY(-4px) !important;
      border-color: rgba(16, 185, 129, 0.45) !important;
      box-shadow: 0 14px 36px rgba(16, 185, 129, 0.14) !important;
    }
    @property --sj-angle { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
    @keyframes sj-orbit { to { --sj-angle: 360deg; } }
    @keyframes sj-materialize { from { opacity: 0; filter: blur(6px); transform: scale(0.985); } to { opacity: 1; filter: blur(0); transform: scale(1); } }
    @keyframes sj-dot-pulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(0, 229, 153, 0.65); } 50% { box-shadow: 0 0 0 7px rgba(0, 229, 153, 0); } }
    @media (prefers-reduced-motion: reduce) {
      .control-panel, .control-panel::before, .sj-pulse-dot { animation: none !important; }
      .control-panel::before { background: linear-gradient(135deg, #10B981, #E8C57D); }
    }
  </style>"""


def main():
    api = HfApi(token=os.environ["HF_TOKEN"])
    html = fetch_text("https://huggingface.co/spaces/spacejourney/sensory-impact-explorer/raw/main/index.html")

    if "Space Journey Solarpunk Luxury & PSM Upgrade" in html:
        print("sensory-impact-explorer/index.html already has Solarpunk Luxury & PSM upgrade.")
        return

    assert "</style>" in html, "</style> tag not found"
    html = html.replace("</style>", LUXURY_CSS_BLOCK, 1)

    old_badge = '<div class="badge-pill">🌿 The Sensory Atlas · Hugging Face Live Hub</div>'
    new_badge = (
        '<div class="sj-brand-header">'
        '<img src="https://spacejourney.app/welcome-extension-chrome/assets/store-icon-128.png?v=34" alt="Space Journey Logo" />'
        '<div class="badge-pill" style="margin-bottom:0;"><span class="sj-pulse-dot"></span> THE SENSORY ATLAS · HUGGING FACE LIVE HUB</div>'
        '</div>'
    )
    if old_badge in html:
        html = html.replace(old_badge, new_badge, 1)

    api.create_commit(
        repo_id="spacejourney/sensory-impact-explorer",
        repo_type="space",
        operations=[CommitOperationAdd(path_in_repo="index.html", path_or_fileobj=html.encode("utf-8"))],
        commit_message="design(explorer): upgrade to Solarpunk Luxury palette (#10B981 + #E8C57D), official logo & PSM animation",
    )
    print("Upgraded sensory-impact-explorer/index.html to Solarpunk Luxury + PSM design.")


if __name__ == "__main__":
    main()
