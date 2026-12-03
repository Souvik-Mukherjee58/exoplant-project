"""Operational endpoints. The latency benchmark exists only when the deployment enables it."""

from typing import Any, Dict

from fastapi import APIRouter, Query

from app.config import settings
from app.services.query_engine import CatalogQueryEngine

router = APIRouter()


def get_latency_benchmark(
    iterations: int = Query(100, ge=10, le=500, description="Number of query iterations to benchmark"),
) -> Dict[str, Any]:
    """
    Time a fixed set of in-process DuckDB queries, one after another (not an HTTP or concurrency measurement).
    """
    engine = CatalogQueryEngine.get_instance()
    return engine.benchmark_latency(iterations=iterations)


# Not registered at all unless enabled: a disabled endpoint must answer 404 and stay out of the OpenAPI schema,
# and any caller could otherwise make the server run up to 500 query iterations per request.
if settings.ENABLE_BENCHMARK_ENDPOINT:
    router.add_api_route("/system/latency-benchmark", get_latency_benchmark, methods=["GET"], response_model=None)
