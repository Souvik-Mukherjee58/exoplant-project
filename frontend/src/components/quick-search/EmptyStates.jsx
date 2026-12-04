import React from 'react';

/** Shown when a query matched nothing. */
export const NoResults = ({ query }) => (
  <div className="py-8 text-center space-y-2">
    <p className="text-sm font-mono text-exosignal-text-muted">
      No target found matching "{query}"
    </p>
    <p className="text-xs text-slate-400">
      Try searching by official catalog identifier, e.g. "Kepler-452 b", "kepler 452 b", "TRAPPIST-1
      e"
    </p>
  </div>
);

/** Shown before anything has been typed. */
export const SearchHint = () => (
  <div className="py-6 text-center space-y-2 text-exosignal-text-muted">
    <p className="text-xs font-mono">
      Type an exoplanet name to search the archive and inspect its exact Linear SHAP attribution
      waterfall.
    </p>
  </div>
);
