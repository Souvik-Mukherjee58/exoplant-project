import React from 'react';

/** The leaderboard's loading indicator. It sits outside the table, which is hidden on phones. */
const LoadingBlock = () => (
  <div className="py-12 text-center text-exosignal-text-muted font-mono text-xs">
    <div className="w-8 h-8 mx-auto mb-2 rounded-full border-2 border-exosignal-cyan border-t-transparent animate-spin"></div>
    Retrieving target rankings from DuckDB engine...
  </div>
);

export default LoadingBlock;
