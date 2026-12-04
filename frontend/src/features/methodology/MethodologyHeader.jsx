import React from 'react';

/** Title, summary and the model badge. */
const MethodologyHeader = () => (
  <div className="border-b border-exosignal-cyan/20 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
    <div>
      <div className="text-xs font-mono text-exosignal-cyan uppercase tracking-wider font-bold mb-1">
        Astrophysical Methodology & Physics Basis
      </div>
      <h1 className="text-3xl font-black text-white font-display">
        Prioritization Methodology & Scientific Gating
      </h1>
      <p className="text-sm text-exosignal-text-secondary mt-1 max-w-2xl">
        Mathematical foundations, 21-feature engineering formulations, unsupervised outlier
        detection, and empirical ranking constraints.
      </p>
    </div>
    <div className="text-xs font-mono text-exosignal-cyan bg-space-inset px-3 py-1.5 rounded-xl border border-exosignal-cyan/20">
      Supervised ML Ranker + SHAP
    </div>
  </div>
);

export default MethodologyHeader;
