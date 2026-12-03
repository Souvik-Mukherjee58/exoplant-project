"""priority_components is a typed struct in the parquet catalog and sorted JSON in the CSV; readers accept the legacy format."""

import json
import logging
import shutil
from pathlib import Path

import pandas as pd
import pyarrow as pa
import pyarrow.parquet as pq
import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.main import app
from app.services import priority_components
from app.services.data_processor import DataProcessor
from app.services.priority_components import parse_components

FIXTURES = Path(__file__).parent / "fixtures"
LOGGER = "app.services.priority_components"

COMPONENTS = {"final_score": 70.0, "data_quality": 100.0}


@pytest.fixture(autouse=True)
def _reset_legacy_warning(monkeypatch):
    """The deprecation warning is once per process; each test starts as if it were the first."""
    monkeypatch.setattr(priority_components, "_legacy_warned", False)


# --- the reader ------------------------------------------------------------------------------------------------


def test_dict_passes_through():
    assert parse_components(COMPONENTS) == COMPONENTS


def test_json_string_parses(caplog):
    with caplog.at_level(logging.WARNING, logger=LOGGER):
        assert parse_components(json.dumps(COMPONENTS, sort_keys=True)) == COMPONENTS
    assert caplog.records == []


def test_legacy_literal_parses_and_warns_once_across_many_calls(caplog):
    legacy = str(COMPONENTS)  # SYNTHETIC: the Python repr that pandas used to write
    with caplog.at_level(logging.WARNING, logger=LOGGER):
        results = [parse_components(legacy, planet=f"SYN-{i} b") for i in range(50)]
    assert all(r == COMPONENTS for r in results)
    deprecations = [r for r in caplog.records if "deprecated" in r.getMessage().lower()]
    assert len(deprecations) == 1


@pytest.mark.parametrize("garbage", ["not a dict at all", "{'unterminated': ", "[1, 2, 3]", "42", "", "{1, 2}"])
def test_garbage_gives_empty_dict_and_names_the_planet(garbage, caplog):
    with caplog.at_level(logging.WARNING, logger=LOGGER):
        assert parse_components(garbage, planet="SYN-9 b") == {}
    assert any("SYN-9 b" in r.getMessage() for r in caplog.records)


def test_never_raises_on_odd_types():
    for odd in (object(), 3.5, b"{}", ["a"], ("a",)):
        assert parse_components(odd, planet="SYN-9 b") == {}


def test_missing_value_is_empty_without_a_warning(caplog):
    with caplog.at_level(logging.WARNING, logger=LOGGER):
        assert parse_components(None) == {}
        assert parse_components(float("nan")) == {}
    assert caplog.records == []


# --- DataProcessor reads the CSV back as dicts -------------------------------------------------------------------


def _processor_for(tmp_path: Path, fixture_name: str) -> DataProcessor:
    shutil.copy(FIXTURES / fixture_name, tmp_path / "processed_exoplanets.csv")
    (tmp_path / "processing_metadata.json").write_text("{}")
    return DataProcessor(raw_dir=str(tmp_path / "raw"), processed_dir=str(tmp_path))


@pytest.mark.parametrize("fixture_name", ["fixture_components_legacy.csv", "fixture_components_json.csv"])
def test_data_processor_returns_dicts_from_either_csv_format(tmp_path, fixture_name):
    df = _processor_for(tmp_path, fixture_name).load_cached_data()
    assert df["priority_components"].tolist() == [
        {"planetary_relevance": 90.5, "final_score": 70.0},
        {"planetary_relevance": 40.0, "final_score": 30.5},
    ]


def test_data_processor_writes_sorted_json_and_keeps_dicts_in_memory(tmp_path):
    processor = DataProcessor(raw_dir=str(tmp_path / "raw"), processed_dir=str(tmp_path))
    df = pd.DataFrame({"planet_name": ["SYN-1 b"], "priority_components": [{"z": 1.0, "a": 2.0}]})
    processor.save_processed_data(df)

    raw = pd.read_csv(tmp_path / "processed_exoplanets.csv")["priority_components"].iloc[0]
    assert raw == '{"a": 2.0, "z": 1.0}'
    assert isinstance(df["priority_components"].iloc[0], dict)  # the caller's frame is not rewritten


# --- the pipeline output -------------------------------------------------------------------------------------------


@pytest.fixture(scope="module")
def pipeline_output(tmp_path_factory):
    """One build of the SYNTHETIC-fixture-sized catalog, with the legacy CSV written into a temp directory."""
    from app import pipeline

    root = tmp_path_factory.mktemp("pipeline_components")
    artifacts = root / "artifacts"
    with pytest.MonkeyPatch.context() as mp:
        # The CSV is only written when building into the real artifacts root.
        mp.setattr(pipeline, "ARTIFACTS_ROOT", artifacts)
        mp.setattr(settings, "PROCESSED_DATA_DIR", root / "processed")
        version_dir = pipeline.build_artifacts(
            version="v1_components_fixture",
            raw_path=str(FIXTURES / "fixture_raw_archive.csv"),
            artifacts_dir=artifacts,
        )
    return version_dir, root / "processed" / "processed_exoplanets.csv"


def test_pipeline_parquet_keeps_priority_components_a_struct(pipeline_output):
    version_dir, _ = pipeline_output
    field = pq.read_schema(version_dir / "planets.parquet").field("priority_components")
    assert pa.types.is_struct(field.type), f"priority_components must stay a struct, got {field.type}"


def test_pipeline_csv_holds_sorted_json(pipeline_output):
    _, csv_path = pipeline_output
    values = pd.read_csv(csv_path)["priority_components"]
    assert len(values) > 0
    for value in values:
        parsed = json.loads(value)  # a Python literal (single quotes) would raise here
        assert list(parsed) == sorted(parsed)
        assert value == json.dumps(parsed, sort_keys=True)


# --- the API on the committed artifact -----------------------------------------------------------------------------


def test_api_serves_the_same_priority_components_as_the_committed_artifact():
    # Values read from backend/artifacts/v1_2026-10-29/planets.parquet before this change.
    expected = {
        "planetary_relevance": 98.3,
        "stellar_characteristics": 85.9,
        "observational_accessibility": 57.5,
        "data_quality": 100.0,
        "anomaly_score": 31.6,
        "final_score": 77.7,
    }
    with TestClient(app) as client:
        resp = client.get("/api/v1/planets/TOI-700 d")
    assert resp.status_code == 200
    assert resp.json()["priority_components"] == expected
