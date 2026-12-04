import React from 'react';
import SectionDivider from '../../components/SectionDivider';

/** Section 02: the registered builds. */
const VersionCatalog = ({ registryData, handleValidateIntegrity }) => (
  <div className="space-y-4">
    <SectionDivider
      number="02"
      title="Artifact Provenance Catalog"
      subtitle="Registered builds and the metrics they recorded (— = not recorded)"
      badge="CATALOG"
      accent="purple"
    />

    <div className="divided-compartment">
      <div className="compartment-header">
        <div>
          <h3 className="text-base font-bold text-white font-display">Registered Model Builds</h3>
          <p className="text-xs font-mono text-exosignal-text-muted">
            Cross-validation metrics on labels that are not human-verified
          </p>
        </div>
        <span className="text-xs font-mono px-3 py-1 rounded-full bg-space-inset border border-exosignal-purple/30 text-purple-300 font-bold">
          {registryData?.total_versions || 0} Registered Builds
        </span>
      </div>

      <div className="p-6">
        <div className="overflow-x-auto rounded-xl border border-exosignal-cyan/20">
          <table className="w-full text-xs font-mono">
            <thead>
              <tr className="border-b border-exosignal-cyan/20 bg-space-inset text-exosignal-text-muted text-left">
                <th className="py-3 px-4">Version Tag</th>
                <th className="py-3 px-4">Deployment Status</th>
                <th className="py-3 px-4">NDCG@10</th>
                <th className="py-3 px-4">MAP</th>
                <th className="py-3 px-4">Precision@10</th>
                <th className="py-3 px-4">Registration Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-exosignal-cyan/10 bg-space-inset">
              {registryData?.versions?.map((v) => {
                const isProduction =
                  v.version === registryData?.active_version || v.status === 'production';
                return (
                  <tr key={v.version} className="hover:bg-space-card-hover transition-colors">
                    <td className="py-3 px-4 font-bold text-white">{v.version}</td>
                    <td className="py-3 px-4">
                      {isProduction ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[10px] font-bold">
                          ACTIVE
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-slate-700/40 text-slate-400 border border-slate-600/40 text-[10px]">
                          {(v.status || 'unknown').toUpperCase()}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-exosignal-cyan font-bold">
                      {v.ndcg_at_10 != null ? v.ndcg_at_10.toFixed(4) : '—'}
                    </td>
                    <td className="py-3 px-4 text-exosignal-purple-light font-bold">
                      {v.map != null ? v.map.toFixed(4) : '—'}
                    </td>
                    <td className="py-3 px-4 text-emerald-400 font-bold">
                      {v.precision_at_10 != null ? v.precision_at_10.toFixed(4) : '—'}
                    </td>
                    <td className="py-3 px-4 text-exosignal-text-muted">
                      {v.registered_at?.slice(0, 10)}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleValidateIntegrity(v.version)}
                        className="px-2.5 py-1 rounded bg-exosignal-cyan/10 hover:bg-exosignal-cyan/20 text-exosignal-cyan border border-exosignal-cyan/30 text-[11px] transition-colors"
                      >
                        Verify Hashes
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
);

export default VersionCatalog;
