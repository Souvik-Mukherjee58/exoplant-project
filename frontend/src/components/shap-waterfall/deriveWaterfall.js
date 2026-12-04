// Pure helpers of the Linear SHAP waterfall: what an explanation says, ready to show.

// A missing value is shown as missing; 0.000 is a value.
export const logit = (value) =>
  Number.isFinite(value) ? `${value > 0 ? '+' : ''}${value.toFixed(3)}` : '—';

// Formatter guaranteed never to display as 0.0 when |phi| > 0.01
export const formatLogOdds = (val) => {
  if (val === null || val === undefined || isNaN(val)) return '—';
  const num = Number(val);
  const sign = num > 0 ? '+' : '';
  return `${sign}${num.toFixed(3)} Δ log-odds`;
};

/** The values of an explanation for one view: the invariants, the listed items and the longest bar. */
export const deriveWaterfall = (explanation, viewMode) => {
  const {
    ml_priority_score = explanation.priority_score,
    mathematical_invariants = {},
    top_positive_drivers = [],
    top_negative_barriers = [],
    full_waterfall = [],
  } = explanation;

  const baseLogit = mathematical_invariants?.base_margin ?? explanation.base_logit ?? null;
  const sumShap = mathematical_invariants?.sum_shap_margin ?? null;
  const finalLogit = mathematical_invariants?.predicted_margin ?? explanation.final_logit ?? null;
  const residual = mathematical_invariants?.reconstruction_error ?? null;
  const convertedPercentile = ml_priority_score;

  const displayedItems =
    viewMode === 'summary'
      ? [...top_positive_drivers, ...top_negative_barriers].sort(
          (a, b) => b.abs_importance - a.abs_importance
        )
      : full_waterfall;

  const maxAbsShap = Math.max(...full_waterfall.map((i) => Math.abs(i.shap_value || 0)), 0.01);

  return {
    convertedPercentile,
    baseLogit,
    sumShap,
    finalLogit,
    residual,
    full_waterfall,
    displayedItems,
    maxAbsShap,
  };
};
