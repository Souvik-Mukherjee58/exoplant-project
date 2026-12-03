"""Population analysis, anomaly PCA, evaluation benchmark and scoring-methodology endpoints."""

import logging
from typing import Any, Dict

from fastapi import APIRouter, HTTPException, Query, status

from app.api.mappers import _row_to_planet_response
from app.api.schemas import AnalysisResponse, AnomalyPCAResponse, MethodologyWeightsResponse
from app.scoring.priority_scorer import TargetPriorityScorer
from app.services.query_engine import CatalogQueryEngine

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("/analysis", response_model=AnalysisResponse)
def get_analysis() -> AnalysisResponse:
    """
    Get overall analysis and population statistics via vectorized DuckDB aggregations.
    """
    engine = CatalogQueryEngine.get_instance()
    stats = engine.get_analysis_stats()
    top_targets = engine.get_top_targets(limit=10)

    return AnalysisResponse(
        total_planets=stats["total_planets"],
        score_distribution=stats["score_distribution"],
        priority_histogram=stats.get("priority_histogram"),
        top_targets=[_row_to_planet_response(t) for t in top_targets],
        anomaly_distribution=stats["anomaly_distribution"],
        hz_distribution=stats["hz_distribution"],
        discovery_method_distribution=stats["discovery_method_distribution"],
    )


@router.get("/anomaly-pca", response_model=AnomalyPCAResponse)
def get_anomaly_pca() -> AnomalyPCAResponse:
    """
    Get PCA data for anomaly visualization from in-memory preloaded artifact.

    Returns 2D PCA projection of exoplanet features along with
    anomaly scores and other metadata for visualization.
    """
    engine = CatalogQueryEngine.get_instance()
    pca_data = engine.get_precomputed_pca()

    if "error" in pca_data:
        logger.warning(f"PCA error: {pca_data['error']}")
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=pca_data["error"])

    return AnomalyPCAResponse(**pca_data)


@router.get("/evaluation/benchmark", response_model=None)
def get_evaluation_benchmark(
    split: str = Query(
        "test",
        pattern="^(test|val)$",
        description="Dataset split to evaluate: 'test' (out-of-time >=2022) or 'val' (2018-2021)",
    ),
) -> Dict[str, Any]:
    """
    Get offline ML ranking evaluation benchmark leaderboard and metrics from in-memory artifact.

    The report compares ranking models and baselines against the artifact's JWST target labels. Those labels
    are NOT human-verified (see reports/LABEL_REVIEW.md), so every metric is provisional.
    """
    engine = CatalogQueryEngine.get_instance()
    report = engine.get_benchmark_report(split=split)
    if "error" in report:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=report["error"])
    return report


@router.get("/methodology/weights", response_model=MethodologyWeightsResponse)
def get_methodology_weights() -> MethodologyWeightsResponse:
    """
    Retrieve domain astrophysical heuristic weighting formulation from priority_scorer.py config.
    """
    scorer = TargetPriorityScorer()
    config = scorer.scoring_config

    pr_w = float(config.get("planetary_relevance_weight", 0.35))
    oa_w = float(config.get("observational_accessibility_weight", 0.30))
    sc_w = float(config.get("stellar_characteristics_weight", 0.15))
    dq_w = float(config.get("data_quality_weight", 0.10))
    as_w = float(config.get("anomaly_score_weight", 0.10))

    weights = {
        "planetary_relevance": pr_w,
        "observational_accessibility": oa_w,
        "stellar_characteristics": sc_w,
        "data_quality": dq_w,
        "anomaly_score": as_w,
    }

    percentages = {
        "planetary_relevance": int(round(pr_w * 100)),
        "observational_accessibility": int(round(oa_w * 100)),
        "stellar_characteristics": int(round(sc_w * 100)),
        "data_quality": int(round(dq_w * 100)),
        "anomaly_score": int(round(as_w * 100)),
    }

    return MethodologyWeightsResponse(
        scoring_config=config,
        weights=weights,
        percentages=percentages,
        total_weight=round(sum(weights.values()), 4),
    )
