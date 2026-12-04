import React from 'react';
import { Link } from 'react-router-dom';
import SectionDivider from '../../components/SectionDivider';
import {
  formatDistance,
  formatRadius,
  formatPeriod,
  formatPriority,
  formatRawScore,
  getCleanHostStar,
} from '../../utils/formatters';
import { renderKemptonThreshold } from './renderKemptonThreshold';

/** The first three targets as cards. */
const Podium = ({ activeTab, includeObserved, podium, isFavorite, toggleFavorite }) => (
  <div className="hidden md:block space-y-4">
    <SectionDivider
      number="01"
      title={
        activeTab === 'validation'
          ? 'Labelled JWST Targets: First Three'
          : 'Highest Ranked: First Three'
      }
      subtitle={
        activeTab === 'validation'
          ? 'Top 3 planets labelled as JWST targets (labels not human-verified), by out-of-fold rank'
          : 'Top 3 planets not labelled as JWST targets, by model rank. The label set is incomplete'
      }
      badge={activeTab === 'validation' ? 'LABELLED (OUT-OF-FOLD)' : 'FIRST THREE'}
      accent={activeTab === 'validation' ? 'purple' : 'amber'}
    />

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {podium.map((planet, idx) => {
        const isFirst = idx === 0;
        const medal = isFirst ? '🥇 First' : idx === 1 ? '🥈 Second' : '🥉 Third';
        const borderGlow = isFirst
          ? 'border-amber-400/50 shadow-neon-emerald'
          : idx === 1
            ? 'border-slate-300/40'
            : 'border-amber-700/40';
        const isFav = isFavorite(planet.planet_name);
        const displayRank =
          activeTab === 'validation'
            ? planet.oof_ml_rank ?? idx + 1
            : includeObserved
              ? planet.priority_rank ?? idx + 1
              : planet.unobserved_rank ?? planet.priority_rank ?? idx + 1;
        const currentScore =
          activeTab === 'validation'
            ? planet.oof_priority_score ?? planet.priority_score
            : planet.priority_score ?? planet.ml_priority_score;

        return (
          <div
            key={planet.planet_name}
            className={`glass-panel p-6 border ${borderGlow} relative overflow-hidden flex flex-col justify-between card-shine`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span
                  className={`text-[11px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full ${
                    isFirst
                      ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                      : 'bg-space-inset text-slate-300 border border-slate-700'
                  }`}
                >
                  {medal} · #{displayRank}
                </span>
                <button
                  type="button"
                  onClick={() => toggleFavorite(planet)}
                  aria-label={
                    isFav
                      ? `Remove ${planet.planet_name} from the watchlist`
                      : `Add ${planet.planet_name} to the watchlist`
                  }
                  className="text-lg hover:scale-125 transition-transform"
                >
                  {isFav ? '★' : '☆'}
                </button>
              </div>

              <Link
                to={`/planet/${encodeURIComponent(planet.planet_name)}`}
                className="block font-display text-2xl font-bold text-white hover:text-exosignal-cyan transition-colors"
              >
                {planet.planet_name}
              </Link>

              <div className="text-xs font-mono text-exosignal-text-muted mb-4">
                Host Star: {getCleanHostStar(planet)}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-space-inset p-3 rounded-xl border border-exosignal-cyan/15 mb-4">
                <div>
                  <span className="text-[10px] text-exosignal-text-muted block">Radius</span>
                  <span className="text-white font-bold">{formatRadius(planet.planet_radius)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-exosignal-text-muted block">
                    Orbital Period
                  </span>
                  <span className="text-white font-bold">
                    {formatPeriod(planet.orbital_period)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-exosignal-text-muted block">Distance</span>
                  <span className="text-white font-bold">{formatDistance(planet.distance)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-exosignal-text-muted block">Size Class</span>
                  <span className="text-exosignal-cyan font-bold truncate block">
                    {planet.kempton_size_class || 'Terrestrial'}
                  </span>
                </div>
              </div>
            </div>

            {/* Percentile Rank & TSM Context */}
            <div className="pt-3 border-t border-exosignal-cyan/15 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono text-exosignal-text-muted uppercase">
                  Percentile Rank
                </span>
                <span
                  className="px-2 py-0.5 rounded text-[11px] font-bold font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 cursor-help"
                  title={`Raw score: ${formatRawScore(currentScore)}`}
                >
                  {planet.percentile_rank_string || 'Percentile not available'}
                </span>
              </div>

              <div className="bg-space-inset p-2.5 rounded-lg border border-slate-700/60 font-mono text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-exosignal-text-muted text-[11px]">TSM Metric:</span>
                  <span className="font-bold text-amber-300">
                    {planet.tsm != null ? planet.tsm.toFixed(1) : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-1 text-[10px]">
                  <span className="text-exosignal-text-muted">Kempton Threshold:</span>
                  {renderKemptonThreshold(planet)}
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span
                  className="text-[10px] font-mono text-exosignal-text-muted cursor-help"
                  title={`Raw score: ${formatRawScore(currentScore)}`}
                >
                  Score:{' '}
                  <span className="text-white font-bold">{formatPriority(currentScore)}</span>
                </span>
                <Link
                  to={`/planet/${encodeURIComponent(planet.planet_name)}`}
                  className="btn-primary-glow text-xs py-1.5 px-3"
                >
                  SHAP Waterfall
                </Link>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

export default Podium;
