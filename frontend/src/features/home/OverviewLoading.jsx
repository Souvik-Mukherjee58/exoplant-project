import React from 'react';

/** Shown instead of the page while its core data loads for the first time. */
const OverviewLoading = () => (
  <div className="py-20 flex flex-col items-center justify-center space-y-4">
    <div className="w-12 h-12 rounded-full border-4 border-exosignal-cyan/20 border-t-exosignal-cyan animate-spin"></div>
    <p className="font-mono text-sm text-exosignal-text-muted">Loading ExoSignal overview…</p>
  </div>
);

export default OverviewLoading;
