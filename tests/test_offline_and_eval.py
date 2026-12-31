import os
import sys
import unittest
import urllib.request
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

import server  # noqa: E402
from eval.run_mcp_eval import run_suite  # noqa: E402


class TestOfflineModeAndReproducibleEval(unittest.TestCase):
    def test_air_gapped_offline_mode_makes_zero_network_calls(self):
        def fail_network(*args, **kwargs):
            raise AssertionError("External network call attempted while SPACE_JOURNEY_OFFLINE=1")

        with patch.dict(os.environ, {"SPACE_JOURNEY_OFFLINE": "1"}), patch.object(
            urllib.request, "urlopen", side_effect=fail_network
        ):
            plan = server.plan_contemplative_journey(city="Rome", origin_city="New York", days=3, locale="en")
            self.assertIn("Rome", str(plan))
            havens = server.discover_secret_haven(city="Rome", area_or_landmark="Colosseum", locale="en")
            self.assertTrue(havens)
            earth = server.explore_sensory_earth(country_or_city="Japan", locale="en")
            self.assertIn("spacejourney.app/earth", str(earth))

    def test_reproducible_eval_suite_passes_100_percent(self):
        report = run_suite()
        self.assertTrue(report["offline_air_gapped"])
        self.assertEqual(report["total"], 18)
        self.assertEqual(
            report["passed"],
            report["total"],
            f"Eval failures: {[r for r in report['results'] if not r['passed']]}",
        )


if __name__ == "__main__":
    unittest.main()
