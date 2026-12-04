import React from 'react';
import SectionDivider from '../../components/SectionDivider';

/** Section 02: the four data pipeline steps. */
const PipelineSection = () => (
  <div className="space-y-4">
    <SectionDivider
      number="02"
      title="Data pipeline"
      subtitle="From the archive download to model features"
      badge="DATA PIPELINE"
      accent="purple"
    />

    <div className="divided-compartment p-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
        <div className="bg-space-inset p-4 rounded-xl border border-exosignal-cyan/20 space-y-1.5">
          <span className="text-exosignal-cyan font-bold block text-sm">
            01 // Ingestion & Manifest Validation
          </span>
          <p className="text-exosignal-text-muted">
            Ingests composite parameters from the NASA Exoplanet Archive with SHA256 integrity
            hashing and local snapshot versioning.
          </p>
        </div>
        <div className="bg-space-inset p-4 rounded-xl border border-exosignal-cyan/20 space-y-1.5">
          <span className="text-exosignal-cyan font-bold block text-sm">
            02 // Physical Fallbacks
          </span>
          <p className="text-exosignal-text-muted">
            Uses an empirical mass-radius power law when the archive has no mass. Known defect:
            above 1.23 R⊕ the served artifact uses M = 2.69 R^0.93, which is not the Chen & Kipping
            (2017) relation and is too small for giant planets, so their TSM is overstated. A
            corrected relation awaits the next model rebuild.
          </p>
        </div>
        <div className="bg-space-inset p-4 rounded-xl border border-exosignal-purple/20 space-y-1.5">
          <span className="text-exosignal-purple-light font-bold block text-sm">
            03 // Spectroscopic Feature Extraction
          </span>
          <p className="text-exosignal-text-muted">
            Derives physical metrics: Transmission Spectroscopy Metric (TSM), Emission Spectroscopy
            Metric (ESM), and atmospheric scale height.
          </p>
        </div>
        <div className="bg-space-inset p-4 rounded-xl border border-emerald-500/20 space-y-1.5">
          <span className="text-emerald-400 font-bold block text-sm">
            04 // Parquet Columnar Storage
          </span>
          <p className="text-exosignal-text-muted">
            Serializes processed tables to columnar Snappy-compressed Parquet, queried directly in
            memory. Latency under load is not yet measured (see reports/LOADTEST.md).
          </p>
        </div>
      </div>
    </div>
  </div>
);

export default PipelineSection;
