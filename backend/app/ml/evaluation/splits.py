"""Dataset splits for the evaluation."""

from typing import Tuple

import pandas as pd


def split_temporal_dataset(df: pd.DataFrame) -> Tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    """
    Split exoplanet dataset into temporal discovery eras:
    - Train split: Discovery Year <= 2017
    - Validation split: Discovery Year 2018 - 2021
    - Test split: Discovery Year >= 2022

    NOTE: Strictly a sanity check (n_pos=1 in test split).
    """
    df = df.copy()
    if "eligible_for_transmission" in df.columns:
        df = df[df["eligible_for_transmission"] == True].copy()

    if "discovery_year" not in df.columns:
        raise ValueError("Dataset missing 'discovery_year' column for temporal splitting")

    years = pd.to_numeric(df["discovery_year"], errors="coerce")
    train_df = df[years <= 2017].copy().reset_index(drop=True)
    val_df = df[(years >= 2018) & (years <= 2021)].copy().reset_index(drop=True)
    test_df = df[years >= 2022].copy().reset_index(drop=True)

    return train_df, val_df, test_df
