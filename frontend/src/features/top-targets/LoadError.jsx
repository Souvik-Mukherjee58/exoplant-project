import React from 'react';

/** The failure message and its Retry button. It sits outside the table, which is hidden on phones. */
const LoadError = ({ error, onRetry }) => (
  <div className="py-8 text-center text-rose-400 font-mono text-xs space-y-3">
    <p>Failed to load targets: {error}</p>
    <button onClick={() => onRetry()} className="btn-secondary-glass text-xs">
      Retry Query
    </button>
  </div>
);

export default LoadError;
