"""Conversion of catalog rows to API responses, and the NaN-safe helpers it needs."""

from typing import Any, Mapping, Optional

import pandas as pd
from fastapi import HTTPException

from app.api.schemas import PlanetDetailResponse, PlanetResponse
from app.services.priority_components import parse_components


def _clean_val(val: Any) -> Any:
    """The value, or None when pandas reports it missing (NaN, NaT, None)."""
    if pd.isna(val):
        return None
    return val


def _first_number(row: Mapping[str, Any], *keys: str) -> Optional[float]:
    """First present, non-NaN value. (`a or b` is wrong here: NaN is truthy and 0.0 is falsy.)"""
    for key in keys:
        val = row.get(key)
        if val is not None and pd.notna(val):
            return float(val)
    return None


def _is_ranked(row: Mapping[str, Any]) -> bool:
    """False only for planets the artifact marks as ineligible for transmission spectroscopy."""
    eligible = row.get("eligible_for_transmission")
    return eligible is None or pd.isna(eligible) or bool(eligible)


def _require_ranked(row: Mapping[str, Any], label: str) -> None:
    if not _is_ranked(row):
        reason = _clean_val(row.get("exclusion_reason")) or "ineligible"
        raise HTTPException(
            status_code=422,
            detail=f"{label} is not ranked (not eligible for transmission spectroscopy: {reason})",
        )


def _true_flag(row: Mapping[str, Any], *keys: str) -> bool:
    """True when any of the flags is set; missing and NaN count as not set."""
    return any(pd.notna(row.get(k)) and bool(row.get(k)) for k in keys)


def _row_to_planet_response(row: pd.Series) -> PlanetResponse:
    """Convert a DataFrame row to PlanetResponse with unified One Score, One Rank."""
    # The model ranks transmission-eligible planets only. The artifact also stores model outputs for ineligible
    # (e.g. non-transiting) planets, up to 99.99; they are meaningless, so they are never served. The heuristic
    # score is a different quantity and is no substitute.
    ranked = _is_ranked(row)
    p_score = _first_number(row, "priority_score", "ml_priority_score") if ranked else None
    heuristic = _first_number(row, "target_priority_score", "heuristic_habitability_score")
    ml_r = int(row["ml_rank"]) if pd.notna(row.get("ml_rank")) else None
    p_rank = int(row["priority_rank"]) if pd.notna(row.get("priority_rank")) else ml_r

    heur_score = _first_number(row, "heuristic_habitability_score", "target_priority_score")

    return PlanetResponse(
        planet_name=row.get("planet_name", ""),
        priority_score=p_score,
        priority_rank=p_rank,
        heuristic_habitability_score=heur_score,
        target_priority_score=heuristic,
        ml_priority_score=_first_number(row, "ml_priority_score", "priority_score") if ranked else None,
        ml_rank=ml_r if ml_r is not None else p_rank,
        rank_delta=int(row["rank_delta"]) if pd.notna(row.get("rank_delta")) else None,
        planet_radius=_clean_val(row.get("planet_radius")),
        planet_mass=_clean_val(row.get("planet_mass")),
        orbital_period=_clean_val(row.get("orbital_period")),
        equilibrium_temperature=_clean_val(row.get("equilibrium_temperature")),
        distance=_clean_val(row.get("distance")),
        hz_status=_clean_val(row.get("hz_status")),
        anomaly_score=_clean_val(row.get("anomaly_score")),
        discovery_method=_clean_val(row.get("discovery_method")),
        is_transiting=_clean_val(row.get("is_transiting")),
        eligible_for_transmission=_clean_val(row.get("eligible_for_transmission")),
        exclusion_reason=_clean_val(row.get("exclusion_reason")),
        already_observed_jwst=_true_flag(row, "already_observed_jwst", "is_jwst_target")
        if pd.notna(row.get("already_observed_jwst")) or pd.notna(row.get("is_jwst_target"))
        else None,
        tsm=_clean_val(row.get("tsm")),
        tsm_threshold=_clean_val(row.get("tsm_threshold")),
        kempton_size_class=_clean_val(row.get("kempton_size_class")),
        percentile_rank=_clean_val(row.get("percentile_rank")) if ranked else None,
        percentile_rank_string=_clean_val(row.get("percentile_rank_string")) if ranked else None,
        oof_ml_rank=int(row["oof_ml_rank"]) if pd.notna(row.get("oof_ml_rank")) else None,
        oof_priority_score=_clean_val(row.get("oof_priority_score")),
        unobserved_rank=int(row["unobserved_rank"]) if pd.notna(row.get("unobserved_rank")) else None,
        is_jwst_target=_true_flag(row, "is_jwst_target", "already_observed_jwst"),
        mass_is_estimated=_mass_is_estimated(row),
        mass_source=_clean_val(row.get("mass_source")),
    )


def _mass_is_estimated(row: pd.Series) -> Optional[bool]:
    """True/False only when the artifact records mass provenance; None (unknown) otherwise.

    Older artifacts have no provenance column. Inferring "measured" from the presence of a mass was wrong:
    most archive masses for transiting planets are themselves estimates from a mass-radius relation.
    """
    value = row.get("mass_is_estimated")
    if value is None or (isinstance(value, float) and pd.isna(value)):
        return None
    return bool(value)


def _row_to_planet_detail_response(row: pd.Series) -> PlanetDetailResponse:
    """Detail response = the list response (single source of truth) plus detail-only fields."""
    base = _row_to_planet_response(row).model_dump()
    return PlanetDetailResponse(
        **base,
        priority_components=parse_components(row.get("priority_components"), planet=row.get("planet_name")),
        stellar_effective_temperature=_clean_val(row.get("stellar_effective_temperature")),
        stellar_radius=_clean_val(row.get("stellar_radius")),
        stellar_mass=_clean_val(row.get("stellar_mass")),
        stellar_metallicity=_clean_val(row.get("stellar_metallicity")),
        stellar_name=_clean_val(row.get("stellar_name")),
        semi_major_axis=_clean_val(row.get("semi_major_axis")),
        earth_similarity=_clean_val(row.get("earth_similarity")),
        observational_accessibility=_clean_val(row.get("observational_accessibility")),
        data_quality=_clean_val(row.get("data_quality")),
    )
