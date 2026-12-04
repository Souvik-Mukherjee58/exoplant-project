import React from 'react';
import SectionDivider from '../../components/SectionDivider';
import { recorded, valueSize, metricNote } from './format';

/** Section 01: the active model deployment and its recorded metrics. */
const ActiveDeployment = ({ activeVersionData, activeUnavailable }) => (
  <div className="space-y-4">
    <SectionDivider
      number="01"
      title="Active Model Deployment Lineage"
      subtitle="The version the API serves. Verify Hashes compares its files with this entry"
      badge="ACTIVE MODEL"
      accent="cyan"
    />

    {activeUnavailable && (
      <p className="text-xs font-mono text-amber-400">Active version unavailable.</p>
    )}

    {activeVersionData && (
      <div className="divided-compartment">
        <div className="compartment-header">
          <div className="flex items-center space-x-3">
            <span className="pulsing-dot emerald"></span>
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-bold block">
                Active Model Deployment
              </span>
              <h3 className="text-2xl font-bold font-mono text-white">
                {activeVersionData.version}
              </h3>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-2 text-xs font-mono text-exosignal-text-muted bg-space-inset px-3 py-1.5 rounded-xl border border-exosignal-cyan/20">
            <span>Registered:</span>
            <span className="text-white font-semibold">
              {activeVersionData.registered_at?.slice(0, 19).replace('T', ' ')} UTC
            </span>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-space-inset rounded-xl p-4 border border-exosignal-cyan/20 shadow-sm">
              <span className="text-xs font-mono text-exosignal-text-muted">NDCG@10</span>
              <div
                className={`${valueSize(
                  activeVersionData.evaluation?.['ndcg@10']
                )} font-bold font-mono text-exosignal-cyan mt-1`}
              >
                {recorded(activeVersionData.evaluation?.['ndcg@10'])}
              </div>
              <span className="text-[11px] text-exosignal-text-muted">
                {metricNote(activeVersionData.evaluation?.['ndcg@10'])}
              </span>
            </div>

            <div className="bg-space-inset rounded-xl p-4 border border-exosignal-cyan/20 shadow-sm">
              <span className="text-xs font-mono text-exosignal-text-muted">
                Mean Avg Precision (MAP)
              </span>
              <div
                className={`${valueSize(
                  activeVersionData.evaluation?.map
                )} font-bold font-mono text-exosignal-purple-light mt-1`}
              >
                {recorded(activeVersionData.evaluation?.map)}
              </div>
              <span className="text-[11px] text-exosignal-text-muted">
                {metricNote(activeVersionData.evaluation?.map)}
              </span>
            </div>

            <div className="bg-space-inset rounded-xl p-4 border border-exosignal-cyan/20 shadow-sm">
              <span className="text-xs font-mono text-exosignal-text-muted">Precision@10</span>
              <div
                className={`${valueSize(
                  activeVersionData.evaluation?.['precision@10']
                )} font-bold font-mono text-emerald-400 mt-1`}
              >
                {recorded(activeVersionData.evaluation?.['precision@10'])}
              </div>
              <span className="text-[11px] text-exosignal-text-muted">
                {metricNote(activeVersionData.evaluation?.['precision@10'])}
              </span>
            </div>

            <div className="bg-space-inset rounded-xl p-4 border border-exosignal-cyan/20 shadow-sm">
              <span className="text-xs font-mono text-exosignal-text-muted">Catalog Format</span>
              <div className="text-lg xl:text-2xl font-bold font-mono text-amber-400 mt-1">
                Parquet + DuckDB
              </div>
              <span className="text-[11px] text-exosignal-text-muted">In-Memory Columnar</span>
            </div>
          </div>

          {/* Training Lineage & Provenance */}
          <div className="pt-4 border-t border-exosignal-cyan/15 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono text-exosignal-text-secondary">
            <div className="bg-space-inset p-3 rounded-xl border border-exosignal-cyan/10">
              <span className="text-exosignal-text-muted block text-[10px]">Algorithm:</span>
              <span className="text-white font-semibold text-xs">
                {activeVersionData.training?.algorithm || 'Not recorded'}
              </span>
            </div>
            <div className="bg-space-inset p-3 rounded-xl border border-exosignal-cyan/10">
              <span className="text-exosignal-text-muted block text-[10px]">
                Inputs of the served model:
              </span>
              <span className="text-white font-semibold text-xs">
                {activeVersionData.served_model_features ?? 'Not available'}
              </span>
              {activeVersionData.training?.n_features != null &&
                activeVersionData.served_model_features != null &&
                activeVersionData.training.n_features !==
                  activeVersionData.served_model_features && (
                  <span className="text-exosignal-text-muted block text-[10px]">
                    The registry entry says {activeVersionData.training.n_features}: it counted only
                    the list of most important inputs.
                  </span>
                )}
            </div>
            <div className="bg-space-inset p-3 rounded-xl border border-exosignal-cyan/10">
              <span className="text-exosignal-text-muted block text-[10px]">Evaluation:</span>
              <span className="text-white font-semibold text-xs">
                Cross-validation grouped by host star (25 folds). No separate test set; the final
                model is fitted on all eligible planets.
              </span>
            </div>
          </div>
        </div>
      </div>
    )}
  </div>
);

export default ActiveDeployment;
