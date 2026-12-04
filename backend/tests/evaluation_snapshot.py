"""Runs the ranking benchmark on the SYNTHETIC fixture catalog, for the evaluation golden test and its regenerator.

Only reads: nothing here writes a fixture (scripts/regenerate_evaluation_golden.py does, behind --confirm).
"""

import json
from pathlib import Path
from typing import Any, Dict

import pandas as pd

FIXTURES = Path(__file__).resolve().parent / "fixtures"
RAW_FIXTURE = FIXTURES / "fixture_raw_archive.csv"
GOLDEN_FIXTURE = FIXTURES / "fixture_evaluation_golden.json"

SEEDS = [42, 43]
K_FOLDS = 5

# Values that change from run to run and so cannot be compared. Anything not listed is compared. (Filled in from
# observation: two runs on the same code are diffed, see scripts/regenerate_evaluation_golden.py.)
VOLATILE_KEYS: Dict[str, str] = {}

NOTE = (
    "SYNTHETIC TEST DATA: generated from the app's own RankingBenchmarkSuite output on "
    "tests/fixtures/fixture_raw_archive.csv (seeds [42, 43], 5 folds); nothing here is hand-written."
)


def fixture_catalog() -> pd.DataFrame:
    """The eligible, scored catalog the pipeline hands to the benchmark, built from the fixture archive."""
    from app.config import settings
    from app.ml.anomaly_detection import AnomalyDetector
    from app.scoring.priority_scorer import TargetPriorityScorer
    from app.services.data_cleaning import DataCleaning
    from app.services.feature_engineering import FeatureEngineering

    featured = FeatureEngineering().transform(DataCleaning().clean(pd.read_csv(RAW_FIXTURE)))
    detector = AnomalyDetector(contamination=settings.ANOMALY_CONTAMINATION, random_state=settings.RANDOM_STATE)
    detector.fit(featured)
    scored = TargetPriorityScorer().score(detector.predict_anomaly_scores(featured))
    return scored[scored["eligible_for_transmission"]].copy()


def strip_volatile(value: Any) -> Any:
    if isinstance(value, dict):
        return {k: strip_volatile(v) for k, v in value.items() if k not in VOLATILE_KEYS}
    if isinstance(value, list):
        return [strip_volatile(v) for v in value]
    return value


def benchmark_report() -> Dict[str, Any]:
    """The full run_benchmark report as plain JSON (what json.dump would write), without volatile values."""
    from app.ml.evaluation import RankingBenchmarkSuite

    report = RankingBenchmarkSuite(seeds=SEEDS, k_folds=K_FOLDS).run_benchmark(fixture_catalog(), eval_split="test")
    return strip_volatile(json.loads(json.dumps(report)))
