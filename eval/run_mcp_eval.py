#!/usr/bin/env python3
"""
Reproducible, zero-dependency offline evaluation suite for Space Journey MCP Engine.

Verifies 4 core engineering dimensions across 18 multilingual (ES/EN/PT) cases:
  1. Kairos Directional Routing & IATA Telemetry
  2. WHO 53 dB Lden Acoustic Sanctuary Retrieval
  3. Air-Gapped Offline Core Resilience (urllib.request.urlopen hard-blocked)
  4. Universal Non-Catalog City Resilience & Schema Integrity

Companion 380-question LLM Cultural Grounding Benchmark:
  https://github.com/spacelabdevteam-hub/cultural-grounding-benchmark
"""

from __future__ import annotations

import argparse
import json
import os
import re
import statistics
import sys
import time
import urllib.request
from pathlib import Path
from typing import Any, Dict, List
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

import server  # noqa: E402


def _blocked_urlopen(*args: Any, **kwargs: Any) -> Any:
    raise RuntimeError("External network I/O is blocked during offline evaluation.")


def _parse_output(raw: Any) -> Dict[str, Any]:
    if isinstance(raw, dict):
        return raw
    if isinstance(raw, str):
        try:
            return json.loads(raw)
        except json.JSONDecodeError:
            return {"raw_text": raw}
    return {"raw_text": str(raw)}


def _extract_db_values(obj: Any) -> List[float]:
    found: List[float] = []
    if isinstance(obj, dict):
        for k, v in obj.items():
            kl = k.lower()
            if kl in ("noise_db", "ruido_db", "decibels", "db_level") and isinstance(v, (int, float)):
                found.append(float(v))
            else:
                found.extend(_extract_db_values(v))
    elif isinstance(obj, list):
        for item in obj:
            found.extend(_extract_db_values(item))
    return found


def run_case(case: Dict[str, Any]) -> Dict[str, Any]:
    tool = case["tool"]
    args = case["args"]
    expect = case["expect"]
    t0 = time.perf_counter()
    errors: List[str] = []

    os.environ["SPACE_JOURNEY_OFFLINE"] = "1"
    with patch.object(urllib.request, "urlopen", side_effect=_blocked_urlopen):
        if tool == "parse_kairos_query":
            parsed = server.parse_kairos_query(args["raw_query"])
            if expect["dest_contains"] not in str(parsed.get("destination", "")).lower():
                errors.append(f"Expected destination containing '{expect['dest_contains']}', got {parsed}")
            if expect["origin_contains"] not in str(parsed.get("origin", "")).lower():
                errors.append(f"Expected origin containing '{expect['origin_contains']}', got {parsed}")
        elif tool == "plan_contemplative_journey":
            res = _parse_output(server.plan_contemplative_journey(**args))
            raw_str = json.dumps(res, ensure_ascii=False)
            if "origin_iata" in expect and expect["origin_iata"] not in raw_str:
                errors.append(f"Missing origin IATA '{expect['origin_iata']}' in output")
            if "dest_iata" in expect and expect["dest_iata"] not in raw_str:
                errors.append(f"Missing destination IATA '{expect['dest_iata']}' in output")
            if "min_hours" in expect:
                m = re.search(r"(\d+)h\s*(\d+)m", raw_str)
                if not m:
                    errors.append("Missing flight duration 'Xh Ym' in Kairos telemetry")
                else:
                    hrs = int(m.group(1)) + int(m.group(2)) / 60.0
                    if not (expect["min_hours"] <= hrs <= expect["max_hours"]):
                        errors.append(f"Flight duration {hrs:.2f}h outside [{expect['min_hours']}, {expect['max_hours']}]")
            for k in expect.get("must_contain_keys", []):
                if k not in raw_str.lower():
                    errors.append(f"Expected key/section '{k}' in itinerary response")
            if "must_contain_text" in expect and expect["must_contain_text"].lower() not in raw_str.lower():
                errors.append(f"Missing text '{expect['must_contain_text']}' in output")
        elif tool == "discover_secret_haven":
            res = _parse_output(server.discover_secret_haven(**args))
            havens = res.get("havens") if isinstance(res.get("havens"), list) else []
            if len(havens) < expect.get("min_results", 1):
                errors.append(f"Expected at least {expect.get('min_results', 1)} curated havens, got {len(havens)}")
            for h in havens:
                coords = h.get("coordinates") or {}
                if not isinstance(coords.get("lat"), (int, float)) or not isinstance(coords.get("lng"), (int, float)):
                    errors.append(f"Haven {h.get('haven_id')} missing numeric coordinates")
                if not str(h.get("canonical_url", "")).startswith("https://"):
                    errors.append(f"Haven {h.get('haven_id')} missing https canonical_url")
            dbs = _extract_db_values(res)
            max_db = expect["max_db"]
            violations = [d for d in dbs if d > max_db]
            if violations:
                errors.append(f"Acoustic ceiling {max_db} dB violated by {violations}")
        elif tool == "explore_sensory_earth":
            res = _parse_output(server.explore_sensory_earth(**args))
            raw_str = json.dumps(res, ensure_ascii=False)
            if expect["must_contain_text"].lower() not in raw_str.lower():
                errors.append(f"Missing '{expect['must_contain_text']}' in explore_sensory_earth output")
        else:
            errors.append(f"Unsupported tool '{tool}'")

    elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)
    return {
        "id": case["id"],
        "dimension": case["dimension"],
        "passed": len(errors) == 0,
        "latency_ms": elapsed_ms,
        "errors": errors,
    }


def run_suite(cases_path: Path | None = None) -> Dict[str, Any]:
    path = cases_path or (Path(__file__).resolve().parent / "eval_cases.json")
    spec = json.loads(path.read_text(encoding="utf-8"))
    results = [run_case(c) for c in spec["cases"]]
    latencies = [r["latency_ms"] for r in results]
    passed = sum(1 for r in results if r["passed"])
    total = len(results)

    by_dim: Dict[str, Dict[str, Any]] = {}
    for r in results:
        d = by_dim.setdefault(r["dimension"], {"passed": 0, "total": 0})
        d["total"] += 1
        if r["passed"]:
            d["passed"] += 1

    sorted_lat = sorted(latencies)
    p50 = round(statistics.median(sorted_lat), 2) if sorted_lat else 0.0
    p95 = round(sorted_lat[min(len(sorted_lat) - 1, int(len(sorted_lat) * 0.95))], 2) if sorted_lat else 0.0

    return {
        "suite": spec["suite"],
        "version": spec["version"],
        "offline_air_gapped": True,
        "passed": passed,
        "total": total,
        "pass_rate": round((passed / total) * 100.0, 2) if total else 0.0,
        "latency_ms": {"p50": p50, "p95": p95},
        "dimensions": by_dim,
        "results": results,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Run reproducible offline MCP evaluation suite.")
    parser.add_argument("--strict", action="store_true", help="Exit 1 if any evaluation case fails.")
    parser.add_argument("--json-out", help="Optional path to write JSON evaluation report.")
    args = parser.parse_args()

    report = run_suite()
    if args.json_out:
        Path(args.json_out).write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    print(
        f"MCP Reproducible Eval (Offline Air-Gapped): {report['passed']}/{report['total']} passed "
        f"({report['pass_rate']}%) | p50={report['latency_ms']['p50']}ms p95={report['latency_ms']['p95']}ms"
    )
    for dim, stats in report["dimensions"].items():
        print(f"  - {dim}: {stats['passed']}/{stats['total']}")
    for r in report["results"]:
        if not r["passed"]:
            print(f"  FAIL {r['id']}: {r['errors']}")

    if args.strict and report["passed"] != report["total"]:
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
