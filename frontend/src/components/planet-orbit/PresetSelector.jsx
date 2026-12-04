import React from 'react';
import { PLANET_PRESETS } from './presets';

/** One pill per illustration style. */
const PresetSelector = ({ selectedKey, onSelect }) => (
  <div className="flex flex-wrap items-center justify-center gap-2">
    {Object.entries(PLANET_PRESETS).map(([key, p]) => (
      <button
        key={key}
        type="button"
        onClick={() => onSelect(key)}
        className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold transition-all flex items-center space-x-1.5 ${
          selectedKey === key
            ? 'bg-exosignal-cyan/25 text-white border border-exosignal-cyan shadow-neon-cyan scale-105'
            : 'bg-space-inset text-exosignal-text-muted hover:text-white border border-exosignal-cyan/15 hover:border-exosignal-cyan/40'
        }`}
      >
        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.glowHex }}></span>
        <span>{p.name}</span>
      </button>
    ))}
  </div>
);

export default PresetSelector;
