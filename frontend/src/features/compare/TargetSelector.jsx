import React from 'react';
import { PriorityScoreDisplay } from '../../components/PriorityBadge';

/** Sidebar: catalogue filter, list and the chosen targets. */
const TargetSelector = ({
  selectedPlanets,
  selectorSearch,
  setSelectorSearch,
  togglePlanetSelection,
  filteredCatalogForSelection,
}) => (
  <div className="glass-panel p-5 border-exosignal-cyan/20">
    <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider mb-3">
      Target Selector (Max 4)
    </h3>

    {/* Search filter in selector */}
    <input
      type="text"
      value={selectorSearch}
      onChange={(e) => setSelectorSearch(e.target.value)}
      placeholder="Filter catalog..."
      aria-label="Filter the catalog by planet name"
      className="w-full mb-3 bg-space-inset border border-exosignal-cyan/30 rounded-xl px-3 py-1.5 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-exosignal-cyan"
    />

    {/* List */}
    <div className="max-h-80 overflow-y-auto space-y-1.5 pr-1">
      {filteredCatalogForSelection.map((planet) => {
        const isSelected = selectedPlanets.some((p) => p.planet_name === planet.planet_name);
        return (
          <button
            key={planet.planet_name}
            type="button"
            onClick={() => togglePlanetSelection(planet)}
            className={`w-full text-left p-2.5 rounded-xl border text-xs font-mono transition-all flex items-center justify-between ${
              isSelected
                ? 'bg-exosignal-cyan/20 border-exosignal-cyan/50 text-white shadow-neon-cyan'
                : 'bg-space-inset border-exosignal-cyan/10 text-exosignal-text-secondary hover:border-exosignal-cyan/30'
            }`}
          >
            <span className="font-semibold truncate">{planet.planet_name}</span>
            <span className="text-[10px] text-exosignal-cyan">
              <PriorityScoreDisplay planet={planet} />
            </span>
          </button>
        );
      })}
    </div>

    {/* Selected Pills */}
    {selectedPlanets.length > 0 && (
      <div className="mt-4 pt-3 border-t border-exosignal-cyan/15 space-y-2">
        <span className="text-[11px] font-mono text-exosignal-text-muted uppercase">
          Selected Targets:
        </span>
        <div className="flex flex-wrap gap-1.5">
          {selectedPlanets.map((planet) => (
            <span
              key={planet.planet_name}
              className="px-2 py-1 rounded-lg bg-exosignal-cyan/15 border border-exosignal-cyan/30 text-white text-xs font-mono flex items-center space-x-1"
            >
              <span>{planet.planet_name}</span>
              <button
                onClick={() => togglePlanetSelection(planet)}
                className="text-rose-400 hover:text-rose-300 ml-1 font-bold"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>
    )}
  </div>
);

export default TargetSelector;
