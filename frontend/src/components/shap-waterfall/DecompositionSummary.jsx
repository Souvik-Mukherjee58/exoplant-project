import React from 'react';
import { logit } from './deriveWaterfall';

/** The four decomposition cards, the served-score note and the additive invariant. */
const DecompositionSummary = ({
  explanation,
  baseLogit,
  sumShap,
  finalLogit,
  residual,
  convertedPercentile,
}) => (
  <>
    {/* KPI Decomposition Cards: Base Logit, Sum SHAP, Final Logit, Converted Percentile */}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 my-6">
      <div className="bg-space-dark rounded-lg p-4 border border-exosignal-cyan/20">
        <p className="text-xs text-exosignal-text/60 font-mono">Base Value (w₀)</p>
        <p className="text-xl font-bold font-mono text-exosignal-text mt-1">{logit(baseLogit)}</p>
        <p className="text-[11px] text-exosignal-text-muted mt-1 font-mono">
          Global intercept (log-odds)
        </p>
      </div>

      <div className="bg-space-dark rounded-lg p-4 border border-exosignal-cyan/20">
        <p className="text-xs text-exosignal-text/60 font-mono">Net Feature Shift (Σ φᵢ)</p>
        <p
          className={`text-xl font-bold font-mono mt-1 ${
            sumShap >= 0 ? 'text-emerald-400' : 'text-rose-400'
          }`}
        >
          {logit(sumShap)}
        </p>
        <p className="text-[11px] text-exosignal-text-muted mt-1 font-mono">Sum of Δ log-odds</p>
      </div>

      <div className="bg-space-dark rounded-lg p-4 border border-exosignal-cyan/30 bg-exosignal-cyan/5">
        <p className="text-xs text-exosignal-accent-light font-semibold font-mono">
          Final Logit (w·x + w₀)
        </p>
        <p className="text-xl font-extrabold font-mono text-exosignal-accent-light mt-1">
          {logit(finalLogit)}
        </p>
        <p className="text-[11px] text-exosignal-text-muted mt-1 font-mono">
          Predicted model margin
        </p>
      </div>

      <div className="bg-space-dark rounded-lg p-4 border border-emerald-500/20 bg-emerald-500/5">
        <p className="text-xs text-emerald-400 font-semibold font-mono">Model Score</p>
        <p className="text-xl font-extrabold font-mono text-emerald-400 mt-1">
          {typeof convertedPercentile === 'number' ? convertedPercentile.toFixed(1) : '—'} / 100
        </p>
        <p className="text-[11px] text-exosignal-text-muted mt-1 font-mono">
          σ(logit) × 100: a ranking score, not a calibrated probability
        </p>
      </div>
    </div>

    {explanation.explains_served_score === false &&
      typeof explanation.served_priority_score === 'number' &&
      typeof convertedPercentile === 'number' && (
        <p
          role="note"
          className="mb-6 p-3 rounded-lg border border-amber-500/30 bg-amber-500/5 text-xs text-amber-300"
        >
          This explains the production model&apos;s score ({convertedPercentile.toFixed(1)}). The
          score shown for this planet ({explanation.served_priority_score.toFixed(1)}) is
          out-of-fold, because the planet is labelled as a JWST target; the fold models are not
          saved, so that score cannot be broken down here.
        </p>
      )}

    {/* Invariant Bar */}
    <div className="p-2.5 rounded-lg bg-space-dark border border-exosignal-cyan/15 flex flex-wrap items-center justify-between text-xs font-mono text-exosignal-text/70 mb-6 gap-2">
      <span className="text-emerald-400 font-semibold">
        Additive Invariant: Σ φᵢ + Base Value = Final Logit
      </span>
      <span className="text-[11px] text-exosignal-text-muted">
        Reconstruction residual: {Number.isFinite(residual) ? residual.toExponential(2) : '—'}
      </span>
    </div>
    <p className="text-[11px] text-exosignal-text-muted font-mono -mt-3 mb-6">
      This explains the production model fitted on all labels. For planets that are themselves
      labels, the rank shown elsewhere uses an out-of-fold score (model not trained on that planet),
      so the two scores can differ.
    </p>
  </>
);

export default DecompositionSummary;
