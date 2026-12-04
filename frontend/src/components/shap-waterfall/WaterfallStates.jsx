import React from 'react';

/** Shown while the explanation is computed. */
export const WaterfallLoading = () => (
  <div className="bg-space-darker rounded-lg border border-exosignal-cyan/20 p-8 text-center">
    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-exosignal-accent"></div>
    <p className="mt-3 text-exosignal-text/70 text-sm font-mono">
      Computing exact Linear SHAP feature attributions (Lundberg & Lee 2017)...
    </p>
  </div>
);

/** Shown when there is no explanation to show. */
export const WaterfallError = ({ error }) => (
  <div className="bg-space-darker rounded-lg border border-exosignal-cyan/20 p-6 text-center text-exosignal-text/60 font-mono">
    <p>Interpretability breakdown unavailable for this target: {error}</p>
  </div>
);
