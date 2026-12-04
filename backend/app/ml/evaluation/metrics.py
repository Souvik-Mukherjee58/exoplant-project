"""Ranking metrics: precision/recall@k, DCG/NDCG, PR-AUC, average precision and the per-fold metric set."""

from typing import Dict

import numpy as np
from sklearn.metrics import average_precision_score


def precision_at_k(y_true: np.ndarray, y_score: np.ndarray, k: int = 10) -> float:
    """
    Compute Precision@K for binary relevance.

    Precision@K = (# relevant items in top K) / K
    """
    if len(y_true) == 0 or k <= 0:
        return 0.0
    k = min(k, len(y_true))
    order = np.argsort(y_score)[::-1]
    top_k_true = y_true[order[:k]]
    return float(np.sum(top_k_true > 0) / k)


def recall_at_k(y_true: np.ndarray, y_score: np.ndarray, k: int = 10) -> float:
    """
    Compute Recall@K for binary relevance.

    Recall@K = (# relevant items in top K) / (total relevant items in candidate pool)
    """
    total_relevant = np.sum(y_true > 0)
    if total_relevant == 0:
        return 0.0
    k = min(k, len(y_true))
    order = np.argsort(y_score)[::-1]
    top_k_true = y_true[order[:k]]
    return float(np.sum(top_k_true > 0) / total_relevant)


def dcg_at_k(y_graded: np.ndarray, order: np.ndarray, k: int) -> float:
    """Compute Discounted Cumulative Gain at K."""
    k = min(k, len(y_graded))
    ranks = np.arange(1, k + 1)
    gains = 2.0 ** y_graded[order[:k]] - 1.0
    discounts = np.log2(ranks + 1.0)
    return float(np.sum(gains / discounts))


def ndcg_at_k(y_true_graded: np.ndarray, y_score: np.ndarray, k: int = 10) -> float:
    """
    Compute Normalized Discounted Cumulative Gain at K (NDCG@K) for graded relevance.

    NDCG@K = DCG@K / IDCG@K
    """
    if len(y_true_graded) == 0 or k <= 0:
        return 0.0
    k = min(k, len(y_true_graded))

    actual_order = np.argsort(y_score)[::-1]
    actual_dcg = dcg_at_k(y_true_graded, actual_order, k)

    ideal_order = np.argsort(y_true_graded)[::-1]
    ideal_dcg = dcg_at_k(y_true_graded, ideal_order, k)

    if ideal_dcg <= 0.0:
        return 0.0
    return float(np.clip(actual_dcg / ideal_dcg, 0.0, 1.0))


def pr_auc_score(y_true: np.ndarray, y_score: np.ndarray) -> float:
    """
    Compute Area Under the Precision-Recall Curve (PR-AUC) using average_precision_score.

    Replaces trapezoidal auc(recall, precision) with sklearn's average_precision_score.
    """
    y_bin = (np.asarray(y_true) > 0).astype(int)
    if len(np.unique(y_bin)) < 2:
        return 0.0
    return float(average_precision_score(y_bin, y_score))


def mean_average_precision(y_true: np.ndarray, y_score: np.ndarray) -> float:
    """
    Compute Average Precision (AP) of one ranking over the full candidate list.

    AP is the mean, over the relevant items (label > 0), of the precision at each one's rank. It equals
    sklearn.metrics.average_precision_score. 0.0 when the labels contain a single class.
    """
    y_bin = (np.asarray(y_true) > 0).astype(int)
    if len(np.unique(y_bin)) < 2:
        return 0.0
    return float(average_precision_score(y_bin, y_score))


def evaluate_fold_metrics(y_true_binary: np.ndarray, y_true_graded: np.ndarray, y_pred: np.ndarray) -> Dict[str, float]:
    """Compute all required ranking metrics for a single evaluation fold."""
    res = {}
    for k in [5, 10, 20, 25]:
        res[f"precision@{k}"] = round(precision_at_k(y_true_binary, y_pred, k=k), 4)

    for k in [10, 25, 50, 100]:
        res[f"recall@{k}"] = round(recall_at_k(y_true_binary, y_pred, k=k), 4)

    res["ndcg@10"] = round(ndcg_at_k(y_true_graded, y_pred, k=10), 4)
    res["ndcg@25"] = round(ndcg_at_k(y_true_graded, y_pred, k=25), 4)

    ap = round(pr_auc_score(y_true_binary, y_pred), 4)
    res["ap"] = ap
    res["map"] = ap
    res["pr_auc"] = ap

    return res
