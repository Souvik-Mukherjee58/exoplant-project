import React from 'react';

/** Page title and the display-limit buttons. */
const TopTargetsHeader = ({ activeTab, limit, setLimit }) => (
  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-exosignal-cyan/20 pb-6">
    <div>
      <div className="text-xs font-mono text-amber-400 uppercase tracking-wider font-bold mb-1">
        Prioritization Leaderboard
      </div>
      <h1 className="text-3xl font-black text-white font-display">
        {activeTab === 'validation'
          ? 'Labelled JWST Targets: Out-Of-Fold Ranks'
          : 'Top Atmospheric Spectroscopy Candidates'}
      </h1>
      <p className="text-sm text-exosignal-text-secondary mt-1 max-w-2xl">
        {activeTab === 'validation'
          ? 'Planets labelled as JWST targets, scored out-of-fold (grouped by host star): no planet is scored by a model trained on its own system. The labels are not human-verified.'
          : 'Planets that our incomplete, unverified label set does not list as JWST targets, ranked by regularized logistic regression, with Kempton et al. (2018) TSM context. Some may already have been observed.'}
      </p>
    </div>

    {/* Limit Selector */}
    <div className="flex items-center space-x-2 font-mono text-xs">
      <span className="text-exosignal-text-muted">Display Top:</span>
      {[10, 25, 50].map((num) => (
        <button
          key={num}
          onClick={() => setLimit(num)}
          aria-label={`Display top ${num} targets`}
          className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
            limit === num
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-neon-emerald'
              : 'bg-space-inset text-exosignal-text-muted hover:text-white border border-slate-700'
          }`}
        >
          {num}
        </button>
      ))}
    </div>
  </div>
);

export default TopTargetsHeader;
