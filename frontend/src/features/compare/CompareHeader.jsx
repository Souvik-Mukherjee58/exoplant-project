import React from 'react';

/** Title and one-paragraph explanation. */
const CompareHeader = () => (
  <div className="border-b border-exosignal-cyan/20 pb-6">
    <div className="text-xs font-mono text-exosignal-cyan uppercase tracking-wider font-bold mb-1">
      Differential Analysis Engine
    </div>
    <h1 className="text-3xl font-black text-white font-display">
      Multi-Target Comparative Analysis
    </h1>
    <p className="text-sm text-exosignal-text-secondary mt-1 max-w-2xl">
      Side-by-side parameters and, for the first two targets, the difference of their Linear SHAP
      attributions (Δφ): how much each model input adds to one score compared with the other. This
      explains the model, not the planets.
    </p>
  </div>
);

export default CompareHeader;
