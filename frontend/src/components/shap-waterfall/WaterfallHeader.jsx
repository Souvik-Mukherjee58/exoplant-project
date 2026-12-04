import React from 'react';

/** Title, citation badge and the rank badges. */
const WaterfallHeader = ({ mlRank, rankDelta }) => (
  <>
    {/* Header with Title and Linear SHAP Citation Badges */}
    <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-exosignal-cyan/10 gap-4">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-bold text-exosignal-text">
            Linear SHAP Interpretability Waterfall
          </h2>
          <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-exosignal-cyan/20 text-exosignal-cyan border border-exosignal-cyan/40 font-mono">
            Lundberg & Lee (2017, NeurIPS)
          </span>
        </div>
        <p className="text-exosignal-text/70 text-sm mt-1">
          Exact local feature attribution decomposing the regularized logistic regression model's
          decision in log-odds units (Δ log-odds) into physical positive drivers and negative
          barriers.
        </p>
      </div>

      {/* Rank & Delta Badges */}
      <div className="flex items-center gap-2">
        {mlRank && (
          <div className="px-3 py-1.5 rounded-lg bg-space-dark border border-exosignal-cyan/30 text-right">
            <span className="text-xs text-exosignal-text/60 block font-mono">ML Rank</span>
            <span className="text-base font-bold text-exosignal-accent-light font-mono">
              #{mlRank}
            </span>
          </div>
        )}
        {rankDelta !== null && rankDelta !== undefined && (
          <div className="px-3 py-1.5 rounded-lg bg-space-dark border border-exosignal-cyan/30 text-right">
            <span className="text-xs text-exosignal-text/60 block font-mono">
              Rank Shift vs Heuristic
            </span>
            <span
              className={`text-base font-bold font-mono ${
                rankDelta > 0
                  ? 'text-emerald-400'
                  : rankDelta < 0
                    ? 'text-rose-400'
                    : 'text-gray-400'
              }`}
            >
              {rankDelta > 0 ? `▲ +${rankDelta}` : rankDelta < 0 ? `▼ ${rankDelta}` : '— 0'}
            </span>
          </div>
        )}
      </div>
    </div>
  </>
);

export default WaterfallHeader;
