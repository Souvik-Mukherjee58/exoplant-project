import React from 'react';

/** Title and the grid / table / SHAP view switch. */
const ExplorerHeader = ({
  viewMode,
  setViewMode,
  filters,
  filteredAndSortedPlanets,
  setShapTarget,
}) => (
  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-exosignal-cyan/20 pb-6">
    <div>
      <div className="text-xs font-mono text-exosignal-cyan uppercase tracking-wider font-bold mb-1">
        Astronomical Catalog Explorer
      </div>
      <h1 className="text-3xl font-black text-white font-display">Exoplanet Target Database</h1>
      <p className="text-sm text-exosignal-text-secondary mt-1 max-w-2xl">
        Columnar Parquet queries over NASA archive parameters. Filter by planetary radius, habitable
        zone alignment, transit probability, or inspect exact Linear SHAP waterfall attributions.
      </p>
    </div>

    {/* View Mode Toggle — Subfeature Navigation */}
    <div className="flex items-center space-x-1.5 bg-space-inset p-1 rounded-xl border border-exosignal-cyan/20">
      <button
        onClick={() => setViewMode('grid')}
        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
          viewMode === 'grid'
            ? 'bg-exosignal-cyan/20 text-exosignal-cyan border border-exosignal-cyan/40 shadow-neon-cyan'
            : 'text-exosignal-text-muted hover:text-white'
        }`}
      >
        🔲 Card Grid
      </button>
      <button
        onClick={() => setViewMode('table')}
        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
          viewMode === 'table'
            ? 'bg-exosignal-cyan/20 text-exosignal-cyan border border-exosignal-cyan/40 shadow-neon-cyan'
            : 'text-exosignal-text-muted hover:text-white'
        }`}
      >
        📋 Data Table
      </button>
      <button
        onClick={() => {
          setViewMode('shap');
          if (filters.name && filteredAndSortedPlanets.length > 0) {
            setShapTarget(filteredAndSortedPlanets[0].planet_name);
          }
        }}
        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
          viewMode === 'shap'
            ? 'bg-purple-500/25 text-purple-300 border border-purple-500/50 shadow-[0_0_12px_rgba(168,85,247,0.4)]'
            : 'text-exosignal-text-muted hover:text-white'
        }`}
      >
        🌲 SHAP Waterfall
      </button>
    </div>
  </div>
);

export default ExplorerHeader;
