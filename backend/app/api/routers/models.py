"""Model information and model registry endpoints (read-only)."""

import logging
from typing import Any, Dict

from fastapi import APIRouter, HTTPException, Query, status

from app.ml.model_consistency import ExplanationsUnavailable
from app.services.query_engine import CatalogQueryEngine

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("/models/ltr/info", response_model=None)
def get_ltr_info() -> Dict[str, Any]:
    """
    Get the supervised ranking model's metadata, hyperparameters and benchmarks from the artifact manifest.
    """
    engine = CatalogQueryEngine.get_instance()
    return engine.get_ltr_info()


@router.get("/models/ltr/feature-importance", response_model=None)
def get_ltr_feature_importance() -> Dict[str, Any]:
    """
    Get ranked feature importances for the supervised ranking model (for the logistic regression: standardized coefficients).
    """
    engine = CatalogQueryEngine.get_instance()
    return engine.get_ltr_feature_importances()


# ================================================================
# Model Registry Endpoints
# ================================================================


@router.get("/models/registry/versions", response_model=None)
def list_registered_versions() -> Dict[str, Any]:
    """
    List all model versions tracked in the Model Registry,
    including their deployment status, offline evaluation metrics, and registration date.
    """
    from app.ml.model_registry import ModelRegistry

    registry = ModelRegistry()
    # One snapshot: active_version and every status in this response come from the same pointer read.
    active, versions = registry.list_versions_with_active()
    return {"active_version": active, "total_versions": len(versions), "versions": versions}


@router.get("/models/registry/active", response_model=None)
def get_active_model_version() -> Dict[str, Any]:
    """
    Get full metadata, provenance, and SHA256 integrity checksums
    for the currently deployed production model.
    """
    from app.ml.model_registry import ModelRegistry

    registry = ModelRegistry()
    # One snapshot: the version and its entry (with its status) come from the same pointer read.
    active_ver, entry = registry.get_active_entry()
    if not active_ver:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No active model version set in registry.")
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Active version '{active_ver}' not found in registry index.",
        )
    # The build environment (host name, platform) is provenance for the repository, not for the public API.
    public = {k: v for k, v in entry.items() if k != "environment"}
    # Promotion is by deployment: the pipeline changes active_version.txt and the API serves the new version
    # after a restart. Report both, so a pointer the processes have not loaded yet is never shown as live.
    served = CatalogQueryEngine.get_instance().active_version
    public["active_version"] = active_ver
    public["served_version"] = served
    public["serving_matches_pointer"] = served == active_ver
    # Entries written before 2026-11-24 record the length of the top-10 list as n_features: count the served model's inputs.
    try:
        from app.ml.explainability import SHAPExplainer

        public["served_model_features"] = len(SHAPExplainer.get_instance().feature_names)
    except ExplanationsUnavailable:
        public["served_model_features"] = None  # the mismatch is reported by /ready and /metrics
    except Exception:
        logger.exception("Model registry: served model unavailable")
        public["served_model_features"] = None
    return public


@router.get("/models/registry/validate/{version}", response_model=None)
def validate_model_integrity(version: str) -> Dict[str, Any]:
    """
    Perform cryptographic integrity validation on serialized model and parquet catalog artifacts
    for a given version. Detects file tampering or silent disk corruption.
    """
    try:
        from app.ml.model_registry import ModelRegistry

        registry = ModelRegistry()
        report = registry.validate_integrity(version)
        if not report.get("valid") and "error" in report:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=report["error"])
        return report
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.get("/models/registry/compare", response_model=None)
def compare_model_versions(
    version_a: str = Query(..., description="First version tag (candidate)"),
    version_b: str = Query(..., description="Second version tag (baseline)"),
) -> Dict[str, Any]:
    """
    Compare offline evaluation metrics (NDCG@10, MAP, PR-AUC), training configs,
    and dataset sizes between two registered model versions.
    """
    try:
        from app.ml.model_registry import ModelRegistry

        registry = ModelRegistry()
        comparison = registry.compare_versions(version_a, version_b)
        if "error" in comparison:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=comparison["error"])
        return comparison
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
