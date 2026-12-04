import React from 'react';
import SectionDivider from '../../components/SectionDivider';

/** Section 04: the A/B comparison of two builds. */
const VersionComparator = ({
  registryData,
  versionA,
  setVersionA,
  versionB,
  setVersionB,
  handleCompare,
  comparing,
  actionMessage,
  comparison,
}) => (
  <div className="space-y-4">
    <SectionDivider
      number="04"
      title="A/B Model Version Comparator"
      subtitle="Side by side: the metrics that two builds recorded. No build is promoted or blocked here"
      badge="COMPARISON"
      accent="amber"
    />

    <div className="divided-compartment">
      <div className="compartment-header flex-col md:flex-row gap-4 [&>*]:max-w-full">
        <div>
          <h3 className="text-base font-bold text-white font-display">A/B Evaluation Console</h3>
          <p className="text-xs font-mono text-exosignal-text-muted">
            Select candidate and baseline builds to inspect NDCG@10, MAP, and Precision@10 deltas
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={versionA}
            onChange={(e) => setVersionA(e.target.value)}
            className="bg-space-inset border border-exosignal-cyan/30 rounded-lg px-3 py-1.5 text-xs font-mono text-white"
          >
            {registryData?.versions?.map((v) => (
              <option key={v.version} value={v.version}>
                Candidate: {v.version}
              </option>
            ))}
          </select>
          <span className="text-exosignal-text-muted text-xs font-mono font-bold">vs</span>
          <select
            value={versionB}
            onChange={(e) => setVersionB(e.target.value)}
            className="bg-space-inset border border-exosignal-purple/30 rounded-lg px-3 py-1.5 text-xs font-mono text-white"
          >
            {registryData?.versions?.map((v) => (
              <option key={v.version} value={v.version}>
                Baseline: {v.version}
              </option>
            ))}
          </select>
          <button onClick={handleCompare} disabled={comparing} className="btn-primary-glow text-xs">
            {comparing ? 'Comparing...' : 'Compare Versions'}
          </button>
        </div>
      </div>

      <div className="p-6">
        {actionMessage && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/20 text-rose-300 text-xs font-mono border border-rose-500/30">
            {actionMessage.text}
          </div>
        )}

        {comparison && Object.keys(comparison.metric_comparison || {}).length === 0 ? (
          <div className="text-center py-8 text-xs font-mono text-exosignal-text-muted">
            No metric is recorded for both builds, so there is nothing to compare.
          </div>
        ) : comparison ? (
          <div className="bg-space-inset rounded-xl p-5 border border-exosignal-purple/20">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
              {Object.entries(comparison.metric_comparison || {}).map(([metric, data]) => (
                <div
                  key={metric}
                  className="p-4 bg-space-card rounded-xl border border-exosignal-cyan/20"
                >
                  <div className="text-exosignal-text-muted uppercase text-[11px] font-bold tracking-wider">
                    {metric}
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-white font-bold">
                      {versionA}:{' '}
                      {data[versionA] !== undefined ? data[versionA]?.toFixed(4) : 'N/A'}
                    </span>
                    <span className="text-exosignal-text-muted">vs</span>
                    <span className="text-white font-bold">
                      {versionB}:{' '}
                      {data[versionB] !== undefined ? data[versionB]?.toFixed(4) : 'N/A'}
                    </span>
                  </div>
                  <div className="mt-3 pt-2 border-t border-exosignal-cyan/15 text-right">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        data.winner === versionA
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {data.delta === 0
                        ? 'No difference'
                        : `Higher: ${data.winner} (${
                            data.delta > 0 ? '+' : ''
                          }${data.delta?.toFixed(4)})`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-xs font-mono text-exosignal-text-muted">
            Click <span className="text-exosignal-cyan font-bold">Compare Versions</span> above to
            execute delta analysis between the selected models.
          </div>
        )}
      </div>
    </div>
  </div>
);

export default VersionComparator;
