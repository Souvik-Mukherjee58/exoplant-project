"""Keeps app/ml/evaluation split into small modules: evaluation.py had grown to 1,092 lines before it became a package."""

from pathlib import Path

import pytest

EVALUATION_DIR = Path(__file__).resolve().parents[1] / "app" / "ml" / "evaluation"
MAX_LINES = 300

# suite.py is one cohesive class; split further only with a design change.
LIMIT_OVERRIDES = {"suite.py": 450}

MODULES = sorted(EVALUATION_DIR.rglob("*.py"))


def test_the_evaluation_package_is_found():
    assert {p.name for p in MODULES} >= {
        "__init__.py",
        "metrics.py",
        "stats.py",
        "splits.py",
        "baselines.py",
        "suite.py",
    }


@pytest.mark.parametrize("module", MODULES, ids=lambda p: p.relative_to(EVALUATION_DIR).as_posix())
def test_evaluation_module_stays_under_the_line_limit(module):
    limit = LIMIT_OVERRIDES.get(module.name, MAX_LINES)
    lines = len(module.read_text(encoding="utf-8").splitlines())
    assert lines <= limit, f"{module.name} has {lines} lines (limit {limit}); split it by concern instead of growing it"
