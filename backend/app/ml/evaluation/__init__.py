"""ML Ranking Evaluation Engine for ExoSignal.

Redesigned Scientific Evaluation & Model Selection Framework:
1. Candidate Models:
   - TSM-only, ESM-only, distance-only, random baselines
   - Logistic regression (L2, class_weight="balanced", standardized log-transformed features) for Variant A and Variant B
   - LightGBM with min_child_samples in {2,3,5}, num_leaves in {4,7,15}, scale_pos_weight = n_neg/n_pos,
     nested training-fold early stopping for Variant A and Variant B
2. Production Model Selection:
   - Evaluated over 25-fold StratifiedGroupKFold (5 seeds x 5 folds) grouped by host star (hostname).
   - Selected production model: Regularized Logistic Regression (Variant A).
   - Generates comprehensive MODEL_SELECTION.md justifying simpler model selection.
3. Score Diversity & Calibration:
   - Measures distinct scores and % ties in the top 50 (deterministic TSM tie-breaking).
   - Reliability calibration bins with explicit statement that scores are ranking scores, not probabilities.
4. Linear SHAP:
   - Exact additive feature attributions phi_i = w_i * (x_i - mean_i) with zero reconstruction error (< 1e-14).

This package was a single module; it is split by concern, and these re-exports keep `from app.ml.evaluation import X`
working for every name that was public there.
"""

from app.ml.evaluation.baselines import (
    DistanceRanker,
    ESIRanker,
    ESMRanker,
    ExoSignalV1Ranker,
    HeuristicCompositeRanker,
    LogisticRegressionARanker,
    LogisticRegressionBRanker,
    ModelARanker,
    ModelBRanker,
    ProductionRanker,
    RandomRanker,
    SupervisedMLRanker,
    TSMRanker,
)
from app.ml.evaluation.metrics import (
    dcg_at_k,
    evaluate_fold_metrics,
    mean_average_precision,
    ndcg_at_k,
    pr_auc_score,
    precision_at_k,
    recall_at_k,
)
from app.ml.evaluation.splits import split_temporal_dataset
from app.ml.evaluation.stats import compute_bootstrap_ci, compute_paired_comparison_vs_tsm
from app.ml.evaluation.suite import RankingBenchmarkSuite

__all__ = [
    "DistanceRanker",
    "ESIRanker",
    "ESMRanker",
    "ExoSignalV1Ranker",
    "HeuristicCompositeRanker",
    "LogisticRegressionARanker",
    "LogisticRegressionBRanker",
    "ModelARanker",
    "ModelBRanker",
    "ProductionRanker",
    "RandomRanker",
    "RankingBenchmarkSuite",
    "SupervisedMLRanker",
    "TSMRanker",
    "compute_bootstrap_ci",
    "compute_paired_comparison_vs_tsm",
    "dcg_at_k",
    "evaluate_fold_metrics",
    "mean_average_precision",
    "ndcg_at_k",
    "pr_auc_score",
    "precision_at_k",
    "recall_at_k",
    "split_temporal_dataset",
]
