import React from 'react';

/** The two view tabs and the include-labelled toggle. */
const ViewTabs = ({ activeTab, setActiveTab, includeObserved, setIncludeObserved }) => (
  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-2 bg-space-inset rounded-2xl border border-exosignal-cyan/20">
    <div className="flex flex-wrap items-center gap-2">
      <button
        onClick={() => setActiveTab('unobserved')}
        className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl font-mono text-xs font-bold transition-all ${
          activeTab === 'unobserved'
            ? 'bg-gradient-to-r from-exosignal-cyan/20 to-blue-500/20 text-white border border-exosignal-cyan shadow-neon-cyan'
            : 'text-exosignal-text-muted hover:text-white hover:bg-slate-800/40'
        }`}
      >
        <span>🔭 Not Labelled As Targets</span>
        <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono">
          Model Rank
        </span>
      </button>

      <button
        onClick={() => setActiveTab('validation')}
        className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl font-mono text-xs font-bold transition-all ${
          activeTab === 'validation'
            ? 'bg-gradient-to-r from-purple-500/20 to-amber-500/20 text-white border border-purple-400 shadow-neon-emerald'
            : 'text-exosignal-text-muted hover:text-white hover:bg-slate-800/40'
        }`}
      >
        <span>🔬 Labelled JWST Targets</span>
        <span className="px-2 py-0.5 rounded-full text-[10px] bg-purple-500/20 text-purple-300 border border-purple-500/40 font-mono">
          Out-of-Fold
        </span>
      </button>
    </div>

    <div className="flex flex-wrap items-center gap-3 px-3">
      {activeTab === 'unobserved' && (
        <label className="flex items-center space-x-2 text-xs font-mono text-slate-300 cursor-pointer select-none px-3 py-1.5 rounded-xl bg-space-inset border border-slate-700 hover:border-exosignal-cyan transition">
          <input
            type="checkbox"
            checked={includeObserved}
            onChange={(e) => setIncludeObserved(e.target.checked)}
            className="rounded border-slate-700 text-exosignal-cyan focus:ring-0 cursor-pointer"
            data-testid="toggle-include-observed"
          />
          <span>Include planets labelled as JWST targets</span>
        </label>
      )}

      <div className="text-[11px] font-mono text-exosignal-text-muted">
        {activeTab === 'unobserved' ? (
          <span className={includeObserved ? 'text-cyan-400' : 'text-emerald-400'}>
            {includeObserved
              ? '● One ranking, including labelled planets (out-of-fold scores)'
              : '● Labelled planets are left out'}
          </span>
        ) : (
          <span className="text-purple-300">
            ● 5-fold StratifiedGroupKFold, grouped by host star
          </span>
        )}
      </div>
    </div>
  </div>
);

export default ViewTabs;
