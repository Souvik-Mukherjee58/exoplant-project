"""The ranking benchmark's full output on the SYNTHETIC fixture catalog is pinned by a golden fixture.

Numbers are compared with math.isclose(rel_tol=1e-9, abs_tol=1e-9): equal when within either. The metrics are rounded to
4 decimals, so platform float noise (different BLAS/libm, seen as 0.0 vs 1.8e-15) is far below 1e-9, while any real
change moves a rounded value by at least 1e-4. The tolerance therefore cannot hide a real change. Everything that is
not a number (names, counts, text, list lengths, keys) must match exactly.

Regenerate only with `python scripts/regenerate_evaluation_golden.py --confirm`; tests never write the fixture.
"""

import json

import pytest
from api_snapshot import FLOAT_ABS_TOL, FLOAT_REL_TOL, differences
from evaluation_snapshot import GOLDEN_FIXTURE, benchmark_report


@pytest.fixture(scope="module")
def golden():
    data = json.loads(GOLDEN_FIXTURE.read_text(encoding="utf-8"))
    assert data["_note"].startswith("SYNTHETIC TEST DATA")
    return data["report"]


def test_the_tolerance_is_the_documented_one():
    assert (FLOAT_REL_TOL, FLOAT_ABS_TOL) == (1e-9, 1e-9)


def test_benchmark_report_matches_the_golden(golden):
    assert differences(benchmark_report(), golden) == []


def test_the_golden_covers_every_part_of_the_report(golden):
    assert {"leaderboard", "primary_protocol", "secondary_protocol", "temporal_sanity_check", "calibration"} <= set(
        golden
    )
    assert golden["models_evaluated"] >= 7
    assert golden["n_positives"] > 0
