const PRODUCTION_MODEL_NAME = 'Logistic Regression (Variant A - All Features)';

/** Metrics of the served model from GET /evaluation/benchmark, under one set of names; null when unknown. */
export function productionMetrics(benchmark) {
  const summary =
    benchmark?.selected_production_model?.model_name === PRODUCTION_MODEL_NAME
      ? benchmark.selected_production_model
      : null;
  const entry = Array.isArray(benchmark?.leaderboard)
    ? benchmark.leaderboard.find((m) => m.model_name === PRODUCTION_MODEL_NAME)
    : null;
  if (!summary && !entry) return null;
  const pick = (a, b) => entry?.[a] ?? summary?.[b] ?? summary?.[a] ?? null;
  return {
    ap: pick('ap', 'mean_ap'),
    ap_std: pick('ap_std', 'mean_ap_std'),
    ap_ci95: pick('ap_ci95', 'ap_ci95'),
    'recall@50': pick('recall@50', 'mean_recall50'),
    'ndcg@25': pick('ndcg@25', 'mean_ndcg25'),
  };
}
