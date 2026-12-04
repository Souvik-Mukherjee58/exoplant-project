import React from 'react';

export const SUGGESTED_QUERIES = [
  'kepler 452 b',
  'TRAPPIST-1 e',
  'TOI-700 d',
  'K2-18 b',
  'WASP-96 b',
];

/** The search field, the loading spinner and the ESC button. */
export const SearchHeader = ({ inputRef, query, setQuery, loading, onClose }) => (
  <div className="p-4 border-b border-exosignal-cyan/20 flex items-center space-x-3 bg-space-inset">
    <span className="text-exosignal-cyan text-lg" aria-hidden="true">
      🔍
    </span>
    <input
      ref={inputRef}
      type="text"
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      placeholder="Search exoplanet (e.g. kepler 452 b, TOI-700 d, TRAPPIST)..."
      aria-label="Search exoplanets"
      className="w-full bg-transparent text-white text-sm font-mono placeholder-slate-400 focus:outline-none"
    />
    {loading && (
      <div
        className="w-4 h-4 border-2 border-exosignal-cyan border-t-transparent rounded-full animate-spin"
        aria-label="Loading results"
      ></div>
    )}
    <button
      onClick={onClose}
      aria-label="Close search modal"
      className="text-xs font-mono px-2 py-1 rounded bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
    >
      ESC
    </button>
  </div>
);

/** One-click example searches. */
export const SuggestionChips = ({ setQuery }) => (
  <div className="px-4 py-2.5 bg-space-inset border-b border-exosignal-cyan/10 flex items-center space-x-2 overflow-x-auto text-xs font-mono">
    <span className="text-exosignal-text-muted shrink-0">Try:</span>
    {SUGGESTED_QUERIES.map((sq) => (
      <button
        key={sq}
        onClick={() => setQuery(sq)}
        aria-label={`Search for ${sq}`}
        className="px-2 py-0.5 rounded-full bg-exosignal-cyan/10 border border-exosignal-cyan/30 text-exosignal-cyan hover:bg-exosignal-cyan/20 transition-colors shrink-0"
      >
        {sq}
      </button>
    ))}
  </div>
);

/** The keyboard hint and the title line. */
export const Footer = () => (
  <div className="px-4 py-2 border-t border-exosignal-cyan/15 bg-space-inset flex items-center justify-between text-[11px] font-mono text-slate-400">
    <span>Navigate with ↑↓ • Enter to select • ESC to exit</span>
    <span>Target Search &amp; Linear SHAP Inspector</span>
  </div>
);
