"""Keeps app/api split into small modules: v1.py had grown to 789 lines before it was divided by concern."""

from pathlib import Path

import pytest

API_DIR = Path(__file__).resolve().parents[1] / "app" / "api"
MAX_LINES = 300
MODULES = sorted(API_DIR.rglob("*.py"))


def test_the_api_package_is_found():
    assert len(MODULES) >= 8


@pytest.mark.parametrize("module", MODULES, ids=lambda p: p.relative_to(API_DIR).as_posix())
def test_api_module_stays_under_the_line_limit(module):
    lines = len(module.read_text(encoding="utf-8").splitlines())
    assert lines <= MAX_LINES, f"{module.name} has {lines} lines; split it by concern instead of growing it"
