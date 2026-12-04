import React from 'react';
import ShapWaterfall from '../ShapWaterfall';

/** The Linear SHAP waterfall of one target, with its way back. */
const ShapView = ({ planetName, onOpenCatalog, onBack }) => (
  <div className="space-y-4">
    <div className="flex items-center justify-between bg-purple-950/40 border border-purple-500/40 p-3 rounded-xl">
      <div>
        <span className="text-xs font-mono text-purple-300 uppercase tracking-wider">
          Target Linear SHAP Waterfall:
        </span>
        <h3 className="text-base font-orbitron normal-case font-bold text-white">{planetName}</h3>
      </div>
      <div className="flex items-center space-x-2">
        <button
          onClick={() => onOpenCatalog(planetName)}
          className="px-2.5 py-1 text-xs font-mono bg-exosignal-cyan/20 text-exosignal-cyan border border-exosignal-cyan/40 rounded-lg hover:bg-exosignal-cyan/30"
        >
          🪐 View in Catalog
        </button>
        <button
          onClick={onBack}
          className="px-2.5 py-1 text-xs font-mono bg-slate-800 text-slate-300 border border-slate-700 rounded-lg hover:text-white"
        >
          &larr; Back to Results
        </button>
      </div>
    </div>

    <ShapWaterfall planetName={planetName} />
  </div>
);

export default ShapView;
