"""Captures the API's observable surface: routes, OpenAPI schemas and sample responses.

Used by test_api_snapshot.py to compare against the committed fixtures, and by scripts/regenerate_api_snapshots.py
to write them. This module only reads the app; it never writes a fixture (tests must not rewrite their own
expectations).

Run as `python tests/api_snapshot.py` from backend/ to print the route and OpenAPI surface of a fresh interpreter. The
benchmark route is registered at import time, so each ENABLE_BENCHMARK_ENDPOINT state needs its own process.
"""

import copy
import json
import math
import os
import subprocess
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional

BACKEND = Path(__file__).resolve().parents[1]
FIXTURES = Path(__file__).resolve().parent / "fixtures"
BENCHMARK_PATH = "/api/v1/system/latency-benchmark"
API_PREFIX = "/api/v1"

OPENAPI_FIXTURE = FIXTURES / "fixture_openapi_snapshot.json"
ROUTES_FIXTURE = FIXTURES / "fixture_route_snapshot.json"
GOLDEN_FIXTURE = FIXTURES / "fixture_api_golden_responses.json"

# Ineligible for transmission spectroscopy in the committed artifact (see test_api_regressions.py).
INELIGIBLE_PLANET = "Proxima Cen b"

GOLDEN_REQUESTS: Dict[str, str] = {
    "planets_limit_5": "/api/v1/planets?limit=5",
    "planets_heuristic_inside_hz": "/api/v1/planets?limit=5&sort_by=heuristic&hz_status=Inside%20HZ",
    "planet_detail_toi_700_d": "/api/v1/planets/TOI-700%20d",
    "explain_toi_700_d": "/api/v1/planets/TOI-700%20d/explain",
    "compare_explain": "/api/v1/planets/compare-explain?planet_a=TOI-700%20d&planet_b=TRAPPIST-1%20e",
    "top_targets": "/api/v1/top-targets",
    "known_targets": "/api/v1/validation/known-targets",
    "recommendations": "/api/v1/recommendations",
    "analysis": "/api/v1/analysis",
    "methodology_weights": "/api/v1/methodology/weights",
    "registry_active": "/api/v1/models/registry/active",
    "unknown_planet_404": "/api/v1/planets/NonExistentPlanet_XYZ999",
    "ineligible_planet_explain_422": f"/api/v1/planets/{INELIGIBLE_PLANET.replace(' ', '%20')}/explain",
}

# Fields that differ on every request or run, and so cannot be compared. Anything not listed here is compared.
EXCLUDED_FIELDS: Dict[str, str] = {
    "request_id": "a new UUID is generated for each request (error responses carry it in error.request_id)",
}
# Not excluded but normalised in every string: Windows reports 'artifacts\v1_...' where Linux reports 'artifacts/v1_...'.
PLATFORM_NORMALISATION = (
    "backslashes in strings are replaced by '/' (registry artifact paths differ by operating system)"
)

NOTE_BASE = "SYNTHETIC TEST DATA: generated from the app's own {what} (nothing here is hand-written)."


def _schema_name(schema: Dict[str, Any]) -> Optional[str]:
    """'{"$ref": ".../PlanetResponse"}' -> 'PlanetResponse'; an array of it -> 'List[PlanetResponse]'; none -> None."""
    if "$ref" in schema:
        return schema["$ref"].rsplit("/", 1)[-1]
    if schema.get("type") == "array" and "$ref" in schema.get("items", {}):
        return f"List[{_schema_name(schema['items'])}]"
    return None


def route_table(spec: Dict[str, Any]) -> List[Dict[str, Any]]:
    """Every documented operation under /api/v1, in registration order (OpenAPI lists paths as routes were added).

    Built from the public OpenAPI document rather than app.routes: this FastAPI version wraps included routers in
    private objects. The operation id carries the endpoint function's name. Routes hidden from the schema
    (/api/v1/health and /metrics, defined in main.py) are not part of the router under test.
    """
    table = []
    for path, operations in spec["paths"].items():
        if not path.startswith(API_PREFIX):
            continue
        for method, operation in operations.items():
            ok = operation["responses"].get("200", {}).get("content", {}).get("application/json", {})
            table.append(
                {
                    "method": method.upper(),
                    "path": path,
                    "operation_id": operation["operationId"],
                    "response_model": _schema_name(ok.get("schema", {})),
                    "status_codes": sorted(operation["responses"]),
                }
            )
    return table


def openapi_surface(app: Any) -> Dict[str, Any]:
    spec = app.openapi()
    return {"paths": spec["paths"], "components": {"schemas": spec["components"]["schemas"]}}


def surface_in_fresh_interpreter(benchmark_enabled: bool) -> Dict[str, Any]:
    """The route list and OpenAPI surface of the app imported in a new process with the benchmark flag set."""
    env = {**os.environ, "ENABLE_BENCHMARK_ENDPOINT": "true" if benchmark_enabled else "false"}
    result = subprocess.run(
        [sys.executable, str(Path(__file__).resolve())],
        cwd=BACKEND,
        env=env,
        capture_output=True,
        text=True,
        timeout=300,
    )
    if result.returncode != 0:
        raise RuntimeError(f"surface probe failed:\n{result.stderr}")
    return json.loads(result.stdout.splitlines()[-1])


def strip_excluded(value: Any) -> Any:
    """A copy of a JSON value without the fields in EXCLUDED_FIELDS, with path separators normalised to '/'."""
    if isinstance(value, dict):
        return {k: strip_excluded(v) for k, v in value.items() if k not in EXCLUDED_FIELDS}
    if isinstance(value, list):
        return [strip_excluded(v) for v in value]
    if isinstance(value, str):
        return value.replace("\\", "/")  # the registry reports artifact paths as the OS writes them
    return value


# Floats differ between platforms in their last digits (different BLAS/libm: the explain endpoint's
# reconstruction_error is 0.0 on one OS and 1.8e-15 on another). Everything else must match exactly.
FLOAT_REL_TOL = 1e-9
FLOAT_ABS_TOL = 1e-9


def differences(live: Any, golden: Any, path: str = "$") -> List[str]:
    """Where two JSON values differ. Numbers within a tight tolerance are equal; all else must be identical."""
    both_numbers = all(isinstance(v, (int, float)) and not isinstance(v, bool) for v in (live, golden))
    if both_numbers and (isinstance(live, float) or isinstance(golden, float)):
        close = math.isclose(live, golden, rel_tol=FLOAT_REL_TOL, abs_tol=FLOAT_ABS_TOL)
        return [] if close else [f"{path}: {live!r} != {golden!r}"]
    if isinstance(live, dict) and isinstance(golden, dict):
        out = [f"{path}: keys differ: {sorted(set(live) ^ set(golden))}"] if live.keys() != golden.keys() else []
        for key in live.keys() & golden.keys():
            out += differences(live[key], golden[key], f"{path}.{key}")
        return out
    if isinstance(live, list) and isinstance(golden, list):
        if len(live) != len(golden):
            return [f"{path}: length {len(live)} != {len(golden)}"]
        return [d for i, (a, b) in enumerate(zip(live, golden)) for d in differences(a, b, f"{path}[{i}]")]
    if type(live) is not type(golden) or live != golden:
        return [f"{path}: {live!r} != {golden!r}"]
    return []


def golden_responses(client: Any) -> Dict[str, Any]:
    out = {}
    for name, path in GOLDEN_REQUESTS.items():
        response = client.get(path)
        out[name] = {"request": f"GET {path}", "status": response.status_code, "body": strip_excluded(response.json())}
    return out


def without_benchmark(surface: Dict[str, Any]) -> Dict[str, Any]:
    """The surface the app has when the benchmark endpoint is off: the one known difference."""
    out = copy.deepcopy(surface)
    if "routes" in out:
        out["routes"] = [r for r in out["routes"] if r["path"] != BENCHMARK_PATH]
    if "paths" in out:
        out["paths"].pop(BENCHMARK_PATH, None)
    return out


if __name__ == "__main__":
    sys.path.insert(0, str(BACKEND))
    from app.main import app  # noqa: E402

    surface = openapi_surface(app)
    print(json.dumps({"routes": route_table({"paths": surface["paths"]}), **surface}))
