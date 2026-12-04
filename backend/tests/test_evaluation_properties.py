"""Property-based tests of the ranking metrics and bootstrap intervals.

Deterministic in CI: derandomize=True, a bounded number of examples, no deadline (timing is not what is tested) and no
example database (nothing is read from or written to disk).

Score transforms use integer-valued scores so scaling and shifting are exact in floating point: with arbitrary floats,
adding a constant can merge two distinct scores into a tie, which is rounding, not a property of the metric.
"""

import numpy as np
import pytest
from hypothesis import given, settings
from hypothesis import strategies as st

from app.ml.evaluation import (
    compute_bootstrap_ci,
    compute_paired_comparison_vs_tsm,
    mean_average_precision,
    ndcg_at_k,
    pr_auc_score,
    precision_at_k,
    recall_at_k,
)

PROPERTY = settings(derandomize=True, max_examples=100, deadline=None, database=None)

# Float noise allowed when comparing two computations that are equal in exact arithmetic.
EPS = 1e-12

SIZES = st.integers(min_value=1, max_value=60)
KS = st.integers(min_value=1, max_value=100)


@st.composite
def ranking(draw, graded: bool = False, positives: bool = False):
    """(labels, integer-valued scores) of one length; optionally graded 0..3 and with at least one relevant item."""
    n = draw(SIZES)
    labels = draw(st.lists(st.integers(0, 3 if graded else 1), min_size=n, max_size=n))
    if positives and not any(labels):
        labels[draw(st.integers(0, n - 1))] = draw(st.integers(1, 3 if graded else 1))
    scores = draw(st.lists(st.integers(-1000, 1000), min_size=n, max_size=n))
    return np.array(labels), np.array(scores, dtype=float)


# --- bounds -----------------------------------------------------------------------------------------------------------


@PROPERTY
@given(ranking(), KS)
def test_precision_and_recall_at_k_are_between_zero_and_one(data, k):
    y, s = data
    assert 0.0 <= precision_at_k(y, s, k=k) <= 1.0
    assert 0.0 <= recall_at_k(y, s, k=k) <= 1.0


@PROPERTY
@given(ranking(graded=True), KS)
def test_ndcg_ap_and_pr_auc_are_between_zero_and_one(data, k):
    y, s = data
    assert 0.0 <= ndcg_at_k(y, s, k=k) <= 1.0
    assert 0.0 <= mean_average_precision(y, s) <= 1.0
    assert 0.0 <= pr_auc_score(y, s) <= 1.0


# --- perfect and reversed rankings ---------------------------------------------------------------------------------------


@PROPERTY
@given(ranking(graded=True, positives=True), KS)
def test_a_perfect_ranking_has_ndcg_one(data, k):
    y, _ = data
    assert ndcg_at_k(y, y.astype(float), k=k) == pytest.approx(1.0, abs=EPS)


@PROPERTY
@given(ranking(graded=True, positives=True), KS)
def test_a_reversed_ranking_never_beats_a_perfect_one(data, k):
    y, _ = data
    perfect = ndcg_at_k(y, y.astype(float), k=k)
    assert ndcg_at_k(y, -y.astype(float), k=k) <= perfect + EPS


# --- invariance to monotone score transforms ---------------------------------------------------------------------------------


@PROPERTY
@given(ranking(graded=True), st.integers(1, 1000), st.integers(-1000, 1000), KS)
def test_scaling_and_shifting_the_scores_changes_nothing(data, scale, shift, k):
    y, s = data
    t = s * scale + shift
    assert mean_average_precision(y, t) == pytest.approx(mean_average_precision(y, s), abs=EPS)
    assert pr_auc_score(y, t) == pytest.approx(pr_auc_score(y, s), abs=EPS)
    assert ndcg_at_k(y, t, k=k) == pytest.approx(ndcg_at_k(y, s, k=k), abs=EPS)
    assert precision_at_k(y, t, k=k) == pytest.approx(precision_at_k(y, s, k=k), abs=EPS)
    assert recall_at_k(y, t, k=k) == pytest.approx(recall_at_k(y, s, k=k), abs=EPS)


# --- no positives: the documented current behaviour (0.0, never an error) ------------------------------------------------------


@PROPERTY
@given(st.integers(1, 60), KS, st.data())
def test_without_positives_every_metric_is_zero(n, k, data):
    scores = np.array(data.draw(st.lists(st.integers(-1000, 1000), min_size=n, max_size=n)), dtype=float)
    y = np.zeros(n, dtype=int)
    assert precision_at_k(y, scores, k=k) == 0.0
    assert recall_at_k(y, scores, k=k) == 0.0
    assert ndcg_at_k(y, scores, k=k) == 0.0
    assert mean_average_precision(y, scores) == 0.0
    assert pr_auc_score(y, scores) == 0.0


def test_empty_inputs_give_zero_and_an_empty_bootstrap_gives_a_zero_interval():
    empty = np.array([])
    assert precision_at_k(empty, empty) == 0.0
    assert recall_at_k(empty, empty) == 0.0
    assert ndcg_at_k(empty, empty) == 0.0
    assert mean_average_precision(empty, empty) == 0.0
    assert pr_auc_score(empty, empty) == 0.0
    assert compute_bootstrap_ci(empty) == (0.0, 0.0)


def test_with_only_positives_average_precision_is_zero_because_there_is_a_single_class():
    y, s = np.ones(5, dtype=int), np.arange(5, dtype=float)
    assert mean_average_precision(y, s) == 0.0
    assert pr_auc_score(y, s) == 0.0


# --- bootstrap intervals -----------------------------------------------------------------------------------------------------------

VALUES = st.lists(st.floats(-1e6, 1e6, allow_nan=False, allow_infinity=False), min_size=1, max_size=30)


@PROPERTY
@given(VALUES, st.integers(0, 10_000), st.floats(0.01, 0.5))
def test_a_bootstrap_interval_is_ordered_and_inside_the_range_of_the_values(values, seed, alpha):
    low, high = compute_bootstrap_ci(np.array(values), n_resamples=50, random_state=seed, alpha=alpha)
    assert low <= high
    # The mean of resampled values stays within their range, up to float rounding in the mean.
    slack = 1e-9 * max(1.0, max(abs(v) for v in values))
    assert min(values) - slack <= low
    assert high <= max(values) + slack


@PROPERTY
@given(st.lists(st.tuples(st.floats(0, 1), st.floats(0, 1)), min_size=1, max_size=30), st.integers(0, 10_000))
def test_a_paired_comparison_interval_is_ordered(pairs, seed):
    model, tsm = zip(*pairs)
    low, high = compute_paired_comparison_vs_tsm(model, tsm, n_resamples=50, random_state=seed)["ci_95"]
    assert low <= high
