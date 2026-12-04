import React from 'react';
import { Link } from 'react-router-dom';
import ShapWaterfall from '../../components/ShapWaterfall';

/** The quick SHAP inspection overlay. */
const InspectModal = ({ inspectingPlanet, setInspectingPlanet }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-space-overlay backdrop-blur-md animate-fadeIn">
    <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-space-card/95 border border-exosignal-cyan/40 rounded-2xl p-6 shadow-2xl space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-exosignal-cyan/20">
        <div className="flex items-center space-x-2">
          <span className="text-xl">🌲</span>
          <div>
            <h3 className="text-lg font-bold text-white font-display">
              Linear SHAP Waterfall — {inspectingPlanet}
            </h3>
            <p className="text-xs font-mono text-exosignal-text-muted">
              Exact local feature attributions via SHAP attribution engine
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Link
            to={`/planet/${encodeURIComponent(inspectingPlanet)}`}
            className="px-3 py-1 rounded-lg bg-exosignal-cyan/15 hover:bg-exosignal-cyan/25 text-exosignal-cyan text-xs font-mono border border-exosignal-cyan/30"
          >
            Full Target Dossier →
          </Link>
          <button
            type="button"
            onClick={() => setInspectingPlanet(null)}
            className="w-8 h-8 rounded-lg bg-space-inset hover:bg-space-card border border-slate-700 text-slate-300 flex items-center justify-center text-sm font-bold"
          >
            ✕
          </button>
        </div>
      </div>

      <ShapWaterfall planetName={inspectingPlanet} />
    </div>
  </div>
);

export default InspectModal;
