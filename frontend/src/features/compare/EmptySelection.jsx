import React from 'react';

/** Shown when no target is selected. */
const EmptySelection = () => (
  <div className="glass-panel p-16 text-center text-exosignal-text-muted space-y-3">
    <span className="text-4xl">🔭</span>
    <h3 className="text-lg font-bold text-white font-display">No Exoplanet Targets Selected</h3>
    <p className="text-xs font-mono max-w-md mx-auto">
      Select targets from the catalog sidebar to compare physical characteristics and view Linear
      SHAP attributions.
    </p>
  </div>
);

export default EmptySelection;
