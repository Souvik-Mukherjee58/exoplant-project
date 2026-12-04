"""Baseline rankers and the supervised model wrappers the benchmark compares."""

from typing import Optional

import numpy as np
import pandas as pd

from app.ml.ltr_model import PriorityRanker


class RandomRanker:
    """Random baseline ranker."""

    name = "Random Baseline"

    def __init__(self, random_state: int = 42):
        self.random_state = random_state

    def predict(self, df: pd.DataFrame) -> np.ndarray:
        rng = np.random.default_rng(self.random_state)
        return rng.uniform(0.0, 1.0, size=len(df))


class DistanceRanker:
    """Distance-only baseline: rank by proximity (nearest stars first)."""

    name = "Distance-Only Baseline"

    def predict(self, df: pd.DataFrame) -> np.ndarray:
        dist = pd.to_numeric(df.get("distance", pd.Series(np.nan, index=df.index)), errors="coerce")
        return np.where(dist.notna() & (dist > 0), 1.0 / (1.0 + dist / 50.0), 0.0)


class TSMRanker:
    """TSM-only baseline: rank by Transmission Spectroscopy Metric (Kempton et al. 2018) descending."""

    name = "TSM-Only Baseline"

    def predict(self, df: pd.DataFrame) -> np.ndarray:
        tsm = pd.to_numeric(
            df.get("tsm", df.get("transmission_spectroscopy_metric", pd.Series(np.nan, index=df.index))),
            errors="coerce",
        ).fillna(0.0)
        return tsm.to_numpy()


class ESMRanker:
    """ESM-only baseline: rank by Emission Spectroscopy Metric (Kempton et al. 2018) descending."""

    name = "ESM-Only Baseline"

    def predict(self, df: pd.DataFrame) -> np.ndarray:
        esm = pd.to_numeric(
            df.get("esm", df.get("emission_spectroscopy_metric", pd.Series(np.nan, index=df.index))), errors="coerce"
        ).fillna(0.0)
        return esm.to_numpy()


class HeuristicCompositeRanker:
    """ExoSignal composite heuristic baseline (target_priority_score)."""

    name = "Heuristic Composite (ExoSignal)"

    def predict(self, df: pd.DataFrame) -> np.ndarray:
        scores = pd.to_numeric(df.get("target_priority_score", pd.Series(0.0, index=df.index)), errors="coerce").fillna(
            0.0
        )
        return scores.to_numpy()


ExoSignalV1Ranker = HeuristicCompositeRanker


class ESIRanker:
    """Earth Similarity Index alone (Schulze-Makuch et al. 2011)."""

    name = "ESI Heuristic Ranker"

    def predict(self, df: pd.DataFrame) -> np.ndarray:
        esi = pd.to_numeric(df.get("earth_similarity", pd.Series(0.0, index=df.index)), errors="coerce").fillna(0.0)
        return esi.to_numpy()


class LogisticRegressionARanker:
    """
    Selected Production Ranker: Regularized Logistic Regression (Variant A - All Features).
    L2 regularization, balanced class weights, standardized log-transformed features.
    """

    name = "Logistic Regression (Variant A - All Features)"

    def __init__(self, random_state: int = 42):
        self.random_state = random_state
        self.model = PriorityRanker(model_type="logistic", feature_variant="A", c_param=1.0, random_state=random_state)
        self.is_fitted = False

    def fit(self, train_df: pd.DataFrame, val_df: Optional[pd.DataFrame] = None) -> "LogisticRegressionARanker":
        self.model.fit(train_df, val_df)
        self.is_fitted = True
        return self

    def predict(self, df: pd.DataFrame) -> np.ndarray:
        if not self.is_fitted:
            raise ValueError(f"{self.name} must be fitted before predict")
        return self.model.predict_raw_scores(df)


class LogisticRegressionBRanker:
    """
    Regularized Logistic Regression (Variant B - Raw Features Only).
    """

    name = "Logistic Regression (Variant B - Raw Features Only)"

    def __init__(self, random_state: int = 42):
        self.random_state = random_state
        self.model = PriorityRanker(model_type="logistic", feature_variant="B", c_param=1.0, random_state=random_state)
        self.is_fitted = False

    def fit(self, train_df: pd.DataFrame, val_df: Optional[pd.DataFrame] = None) -> "LogisticRegressionBRanker":
        self.model.fit(train_df, val_df)
        self.is_fitted = True
        return self

    def predict(self, df: pd.DataFrame) -> np.ndarray:
        if not self.is_fitted:
            raise ValueError(f"{self.name} must be fitted before predict")
        return self.model.predict_raw_scores(df)


class ModelARanker:
    """
    Model A: Supervised LightGBM Ranker with 21 physical + proxy features.
    Configured with small min_child_samples=3, num_leaves=4, scale_pos_weight.
    """

    name = "Model A (LightGBM - All Features)"

    def __init__(self, random_state: int = 42):
        self.random_state = random_state
        self.model = PriorityRanker(
            model_type="lightgbm", feature_variant="A", num_leaves=4, min_child_samples=3, random_state=random_state
        )
        self.is_fitted = False

    def fit(self, train_df: pd.DataFrame, val_df: Optional[pd.DataFrame] = None) -> "ModelARanker":
        self.model.fit(train_df, val_df)
        self.is_fitted = True
        return self

    def predict(self, df: pd.DataFrame) -> np.ndarray:
        if not self.is_fitted:
            raise ValueError(f"{self.name} must be fitted before predict")
        return self.model.predict_raw_scores(df)


class ModelBRanker:
    """
    Model B: Supervised LightGBM Ranker with 18 raw physical features (proxy leakage isolated).
    """

    name = "Model B (LightGBM - Raw Features Only)"

    def __init__(self, random_state: int = 42):
        self.random_state = random_state
        self.model = PriorityRanker(
            model_type="lightgbm", feature_variant="B", num_leaves=4, min_child_samples=3, random_state=random_state
        )
        self.is_fitted = False

    def fit(self, train_df: pd.DataFrame, val_df: Optional[pd.DataFrame] = None) -> "ModelBRanker":
        self.model.fit(train_df, val_df)
        self.is_fitted = True
        return self

    def predict(self, df: pd.DataFrame) -> np.ndarray:
        if not self.is_fitted:
            raise ValueError(f"{self.name} must be fitted before predict")
        return self.model.predict_raw_scores(df)


# Production Model Alias
ProductionRanker = LogisticRegressionARanker
SupervisedMLRanker = LogisticRegressionARanker
