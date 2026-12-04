import React from 'react';

/** Shown instead of the selector and the comparison when the catalogue cannot be loaded. */
const LoadError = ({ error, onRetry }) => (
  <div className="glass-panel p-8 text-center text-rose-400 font-mono text-xs space-y-3">
    <p>Failed to load catalog: {error}</p>
    <button onClick={() => onRetry()} className="btn-secondary-glass text-xs">
      Retry Catalog
    </button>
  </div>
);

export default LoadError;
