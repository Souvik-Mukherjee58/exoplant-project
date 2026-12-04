"""Regenerate the ranking-benchmark golden fixture from the app's current output.

    cd backend && python scripts/regenerate_evaluation_golden.py --confirm

Run this only after a deliberate change to the evaluation, and review the fixture diff like any other change: it is
what test_evaluation_golden.py holds the benchmark to. Tests never write it. Without --confirm nothing is written.
"""

import argparse
import json
import sys
from pathlib import Path

BACKEND = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(BACKEND), str(BACKEND / "tests")]

import conftest  # noqa: E402,F401  - sets the same test environment (fixture reference catalog) before the app imports
import evaluation_snapshot as snap  # noqa: E402


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--confirm", action="store_true", help="required: overwrite the committed fixture")
    if not parser.parse_args().confirm:
        print("Refusing to overwrite the evaluation golden without --confirm.", file=sys.stderr)
        return 2

    stripped = "; ".join(f"'{k}' ({why})" for k, why in snap.VOLATILE_KEYS.items()) or "none: two runs were identical"
    payload = {
        "_note": f"{snap.NOTE} Values stripped because they change from run to run: {stripped}.",
        "report": snap.benchmark_report(),
    }
    snap.GOLDEN_FIXTURE.write_text(json.dumps(payload, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    print(f"wrote {snap.GOLDEN_FIXTURE.relative_to(BACKEND)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
