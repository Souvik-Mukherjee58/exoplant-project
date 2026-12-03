"""Reading and writing the priority_components breakdown.

In the Parquet catalog it is a typed struct (read back as a dict). In CSV it is a sorted-key JSON string. Older
CSVs hold the Python repr that pandas wrote when it stringified the dict; they are still read, with a warning.
"""

import ast
import json
import logging
from typing import Any, Dict, Optional

import pandas as pd

logger = logging.getLogger(__name__)

COLUMN = "priority_components"

_legacy_warned = False


def _warn_legacy_once() -> None:
    global _legacy_warned
    if not _legacy_warned:
        _legacy_warned = True
        logger.warning(
            "priority_components in Python-literal format is deprecated; rebuild the artifact or CSV to write JSON"
        )


def _as_dict(parsed: object) -> Optional[Dict[str, Any]]:
    return parsed if isinstance(parsed, dict) else None


def _from_legacy_literal(text: str) -> Optional[Dict[str, Any]]:
    try:
        return _as_dict(ast.literal_eval(text))
    except (ValueError, SyntaxError, MemoryError, RecursionError):  # literal_eval's failures on bad or huge input
        return None


def parse_components(val: object, planet: Optional[str] = None) -> Dict[str, Any]:
    """Return the components as a dict; {} when there are none or the value is unreadable. Never raises."""
    if isinstance(val, dict):
        return val
    if val is None or (isinstance(val, float) and pd.isna(val)):  # absent, not malformed
        return {}
    if isinstance(val, str):
        try:
            parsed = _as_dict(json.loads(val))
        except ValueError:
            parsed = None
        if parsed is not None:
            return parsed
        # The legacy Python-literal format exists only in artifacts and CSVs built before JSON was written.
        # Remove this fallback (and ast) after the next artifact rebuild.
        parsed = _from_legacy_literal(val)
        if parsed is not None:
            _warn_legacy_once()
            return parsed
    logger.warning("Unreadable priority_components for planet %r; serving no components", planet)
    return {}


def to_csv_ready(df: pd.DataFrame) -> pd.DataFrame:
    """A copy whose priority_components column is sorted-key JSON, for writing to CSV; df itself is unchanged."""
    if COLUMN not in df.columns:
        return df
    out = df.copy()
    out[COLUMN] = [json.dumps(parse_components(v), sort_keys=True) for v in df[COLUMN]]
    return out


def parse_column(df: pd.DataFrame) -> pd.DataFrame:
    """Turn a CSV-loaded priority_components column back into dicts, naming the planet in any warning."""
    if COLUMN not in df.columns:
        return df
    names = df["planet_name"] if "planet_name" in df.columns else [None] * len(df)
    df[COLUMN] = [parse_components(v, planet=n) for v, n in zip(df[COLUMN], names)]
    return df
