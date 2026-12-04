import React from 'react';
import { formatLogOdds } from './deriveWaterfall';

/** The view toggle, the list of contributions and the legend. */
const WaterfallList = ({ viewMode, setViewMode, full_waterfall, displayedItems, maxAbsShap }) => (
  <>
    {/* Toggle View Mode */}
    <div className="flex flex-wrap items-center justify-between gap-3 mt-6 mb-4">
      <h3 className="text-base font-semibold text-exosignal-text">
        {viewMode === 'summary'
          ? 'Key Physical Drivers & Barriers (Δ log-odds)'
          : 'All Model Feature Contributions (Δ log-odds)'}
      </h3>
      <div className="flex items-center bg-space-dark p-1 rounded-lg border border-exosignal-cyan/20">
        <button
          onClick={() => setViewMode('summary')}
          className={`px-3 py-1 rounded text-xs font-medium font-mono transition ${
            viewMode === 'summary'
              ? 'bg-exosignal-cyan text-space-darker font-bold'
              : 'text-exosignal-text/70 hover:text-white'
          }`}
        >
          Key Drivers (10)
        </button>
        <button
          onClick={() => setViewMode('full')}
          className={`px-3 py-1 rounded text-xs font-medium font-mono transition ${
            viewMode === 'full'
              ? 'bg-exosignal-cyan text-space-darker font-bold'
              : 'text-exosignal-text/70 hover:text-white'
          }`}
        >
          Full Waterfall ({full_waterfall.length})
        </button>
      </div>
    </div>

    {/* Waterfall List */}
    <div className="space-y-3 mt-4">
      {displayedItems.map((item) => {
        const isPos = item.direction === 'positive' || item.shap_value >= 0;
        const barWidthPercent = Math.min(
          100,
          Math.max(4, Math.round((Math.abs(item.shap_value) / maxAbsShap) * 100))
        );

        return (
          <div
            key={item.feature}
            className="bg-space-dark rounded-lg p-3 border border-exosignal-cyan/15 hover:border-exosignal-cyan/40 transition"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between text-sm gap-2">
              <div className="flex-1 min-w-[200px]">
                <span className="font-semibold text-exosignal-text">{item.display_name}</span>
                <span className="text-xs font-mono text-exosignal-accent-light ml-2">
                  ({item.raw_value})
                </span>
                {item.description && (
                  <p className="text-xs text-exosignal-text-muted mt-0.5">{item.description}</p>
                )}
              </div>

              <div className="flex items-center gap-4 text-right">
                <span
                  className={`text-sm font-bold font-mono min-w-[130px] ${
                    isPos ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {formatLogOdds(item.shap_value)}
                </span>
              </div>
            </div>

            {/* Dual-Direction Relative Bar */}
            <div className="mt-2 w-full bg-space-darker h-2 rounded-full overflow-hidden flex items-center">
              <div className="w-1/2 flex justify-end">
                {!isPos && (
                  <div
                    className="bg-rose-500 h-2 rounded-l-full transition-all duration-500"
                    style={{ width: `${barWidthPercent}%` }}
                  />
                )}
              </div>
              <div className="w-[2px] h-full bg-exosignal-cyan/40" />
              <div className="w-1/2 flex justify-start">
                {isPos && (
                  <div
                    className="bg-emerald-400 h-2 rounded-r-full transition-all duration-500"
                    style={{ width: `${barWidthPercent}%` }}
                  />
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>

    {/* Explanatory Physical Legend */}
    <div className="mt-6 pt-4 border-t border-exosignal-cyan/10 flex flex-wrap items-center justify-between text-xs text-exosignal-text/60 gap-4 font-mono">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 shrink-0 rounded-full bg-emerald-400 inline-block" />
          <span>Positive Driver (+Δ log-odds elevates rank)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 shrink-0 rounded-full bg-rose-500 inline-block" />
          <span>Negative Barrier (-Δ log-odds suppresses rank)</span>
        </div>
      </div>
      <span>Citation: Lundberg & Lee (2017, NeurIPS)</span>
    </div>
  </>
);

export default WaterfallList;
