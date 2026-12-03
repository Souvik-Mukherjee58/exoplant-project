"""SHAP explanation endpoints for one planet and for a pair of planets."""

from typing import Any, Dict

from fastapi import APIRouter, HTTPException, Query, status

from app.api.mappers import _require_ranked
from app.api.schemas import ComparisonExplanationResponse, PlanetExplanationResponse
from app.ml.explainability import SHAPExplainer
from app.services.query_engine import CatalogQueryEngine

router = APIRouter()


@router.get("/planets/compare-explain", response_model=ComparisonExplanationResponse)
def get_comparison_explanation(
    planet_a: str = Query(..., description="Target name of first exoplanet"),
    planet_b: str = Query(..., description="Target name of second exoplanet"),
) -> Dict[str, Any]:
    """
    Differential Linear SHAP attribution: explains ranking differentials between two planets.

    Computes Delta_phi_i = phi_i(A) - phi_i(B) to isolate why Planet A ranks higher or lower than Planet B.
    """
    if not planet_a.strip() or not planet_b.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Both planet_a and planet_b must be non-empty strings"
        )

    engine = CatalogQueryEngine.get_instance()
    row_a = engine.get_planet_by_name(planet_a)
    if row_a is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Planet A '{planet_a}' not found in catalog")

    row_b = engine.get_planet_by_name(planet_b)
    if row_b is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Planet B '{planet_b}' not found in catalog")

    _require_ranked(row_a, f"Planet A '{planet_a}'")
    _require_ranked(row_b, f"Planet B '{planet_b}'")
    explainer = SHAPExplainer.get_instance()
    return explainer.explain_comparison(row_a, row_b)


@router.get("/planets/{planet_name}/explain", response_model=PlanetExplanationResponse)
@router.get("/explain/{planet_name}", response_model=PlanetExplanationResponse)
def get_planet_explanation(planet_name: str) -> Dict[str, Any]:
    """
    Compute exact Linear SHAP feature attribution waterfall and ranking drivers for an individual exoplanet.

    Guarantees the mathematical conservation invariant: sum(phi_i) + base_margin = predicted_margin.
    """
    if not planet_name or len(planet_name.strip()) == 0:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Planet name cannot be empty")

    engine = CatalogQueryEngine.get_instance()
    planet_row = engine.get_planet_by_name(planet_name)

    if planet_row is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=f"Planet '{planet_name}' not found in the dataset"
        )

    _require_ranked(planet_row, f"Planet '{planet_name}'")
    explainer = SHAPExplainer.get_instance()
    return explainer.explain_planet(planet_row)
