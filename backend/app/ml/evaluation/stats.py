"""Bootstrap confidence intervals and the paired comparison against TSM."""

from typing import Any, Dict, Sequence, Tuple

import numpy as np


def compute_bootstrap_ci(
    values: np.ndarray, n_resamples: int = 1000, random_state: int = 42, alpha: float = 0.05
) -> Tuple[float, float]:
    """Compute empirical percentile bootstrap confidence interval with fixed seed."""
    arr = np.asarray(values, dtype=float)
    if len(arr) == 0:
        return 0.0, 0.0
    if len(arr) == 1:
        return float(arr[0]), float(arr[0])

    rng = np.random.default_rng(random_state)
    n = len(arr)
    boot_means = np.empty(n_resamples, dtype=float)
    for i in range(n_resamples):
        sample = rng.choice(arr, size=n, replace=True)
        boot_means[i] = sample.mean()

    lower_pct = 100.0 * (alpha / 2.0)
    upper_pct = 100.0 * (1.0 - alpha / 2.0)
    ci_lower = float(np.percentile(boot_means, lower_pct))
    ci_upper = float(np.percentile(boot_means, upper_pct))
    return ci_lower, ci_upper


def compute_paired_comparison_vs_tsm(
    model_values: np.ndarray | Sequence[float],
    tsm_values: np.ndarray | Sequence[float],
    n_resamples: int = 1000,
    random_state: int = 42,
) -> Dict[str, Any]:
    """
    Compute per-fold paired difference (model - TSM) with 95% bootstrap CI.
    State 'no significant difference' when the CI includes 0.
    """
    diffs = np.asarray(model_values, dtype=float) - np.asarray(tsm_values, dtype=float)
    diff_mean = float(np.mean(diffs))
    diff_std = float(np.std(diffs))
    ci_lower, ci_upper = compute_bootstrap_ci(diffs, n_resamples=n_resamples, random_state=random_state)

    ci_includes_zero = bool(ci_lower <= 0.0 <= ci_upper)
    if ci_includes_zero:
        statement = "no significant difference"
        is_significant = False
    elif diff_mean > 0:
        statement = "statistically significant improvement"
        is_significant = True
    else:
        statement = "statistically significant underperformance"
        is_significant = True

    return {
        "diff_mean": round(diff_mean, 4),
        "diff_std": round(diff_std, 4),
        "ci_95": [round(ci_lower, 4), round(ci_upper, 4)],
        "ci_includes_zero": ci_includes_zero,
        "is_significant": is_significant,
        "statement": statement,
    }
