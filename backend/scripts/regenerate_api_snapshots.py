"""Regenerate the API snapshot and golden-response fixtures from the app's current output.

    cd backend && python scripts/regenerate_api_snapshots.py --confirm

Run this only after a deliberate API change, and review the fixture diff like any other change: the fixtures are
what test_api_snapshot.py holds the API to. Tests never write them. Without --confirm nothing is written.
"""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict

BACKEND = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(BACKEND), str(BACKEND / "tests")]

import api_snapshot as snap  # noqa: E402
import conftest  # noqa: E402,F401  - sets the same test environment (fixture catalog, flags) before the app imports


def _write(path: Path, payload: Dict[str, Any]) -> None:
    path.write_text(json.dumps(payload, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    print(f"wrote {path.relative_to(BACKEND)}")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--confirm", action="store_true", help="required: overwrite the committed fixtures")
    if not parser.parse_args().confirm:
        print("Refusing to overwrite the API snapshots without --confirm.", file=sys.stderr)
        return 2

    from fastapi.testclient import TestClient

    from app.main import app

    surface = snap.surface_in_fresh_interpreter(benchmark_enabled=True)
    excluded = "; ".join(f"'{k}' ({why})" for k, why in snap.EXCLUDED_FIELDS.items())

    _write(
        snap.OPENAPI_FIXTURE,
        {
            "_note": snap.NOTE_BASE.format(what="OpenAPI output") + " Generated with ENABLE_BENCHMARK_ENDPOINT=true.",
            "paths": surface["paths"],
            "components": surface["components"],
        },
    )
    _write(
        snap.ROUTES_FIXTURE,
        {
            "_note": snap.NOTE_BASE.format(what="route table (derived from the OpenAPI document)")
            + " Generated with ENABLE_BENCHMARK_ENDPOINT=true; 'routes' is the registration order at generation time.",
            "routes": surface["routes"],
        },
    )
    with TestClient(app) as client:
        responses = snap.golden_responses(client)
    _write(
        snap.GOLDEN_FIXTURE,
        {
            "_note": snap.NOTE_BASE.format(what="responses against the committed artifact")
            + f" Fields that vary per request are stripped wherever they appear: {excluded}. None of the responses below"
            " contains one today, so nothing is currently excluded." + f" Normalised: {snap.PLATFORM_NORMALISATION}.",
            "responses": responses,
        },
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
