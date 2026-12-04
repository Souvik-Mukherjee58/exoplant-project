import React from 'react';
import SectionDivider from '../../components/SectionDivider';
import { formatPriority } from '../../utils/formatters';

/** Section 01: summary statistics of the catalogue. */
const OverviewStats = ({ stats, scoreStats }) => (
  <div className="space-y-6">
    <SectionDivider
      number="01"
      title="Catalogue overview"
      subtitle="Summary statistics across the whole catalogue"
      badge="VITAL STATS"
      accent="cyan"
    />

    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      <div className="divided-compartment p-5">
        <p className="text-[10px] font-mono text-exosignal-text-muted uppercase mb-1 font-semibold">
          Total Catalog
        </p>
        <p className="text-2xl font-bold font-mono text-white">
          {stats.total_planets?.toLocaleString()}
        </p>
        <span className="text-[10px] font-mono text-exosignal-cyan mt-1 block">
          Targets Ingested
        </span>
      </div>
      <div className="divided-compartment p-5">
        <p className="text-[10px] font-mono text-exosignal-text-muted uppercase mb-1 font-semibold">
          Heuristic Score Range
        </p>
        <p className="text-2xl font-bold font-mono text-exosignal-cyan">
          {formatPriority(scoreStats.min)}–{formatPriority(scoreStats.max)}
        </p>
        <span className="text-[10px] font-mono text-emerald-400 mt-1 block">
          0-100 Standard Scale
        </span>
      </div>
      <div className="divided-compartment p-5">
        <p className="text-[10px] font-mono text-exosignal-text-muted uppercase mb-1 font-semibold">
          Mean Heuristic Score
        </p>
        <p className="text-2xl font-bold font-mono text-exosignal-purple-light">
          {formatPriority(scoreStats.mean)}
        </p>
        <span className="text-[10px] font-mono text-purple-300 mt-1 block">Catalog Baseline</span>
      </div>
      <div className="divided-compartment p-5">
        <p className="text-[10px] font-mono text-exosignal-text-muted uppercase mb-1 font-semibold">
          Median Heuristic Score
        </p>
        <p className="text-2xl font-bold font-mono text-emerald-400">
          {formatPriority(scoreStats.median)}
        </p>
        <span className="text-[10px] font-mono text-emerald-300 mt-1 block">P50 Score</span>
      </div>
      <div className="divided-compartment p-5">
        <p className="text-[10px] font-mono text-exosignal-text-muted uppercase mb-1 font-semibold">
          Standard Dev
        </p>
        <p className="text-2xl font-bold font-mono text-amber-400">
          {formatPriority(scoreStats.std)}
        </p>
        <span className="text-[10px] font-mono text-amber-300 mt-1 block">Standard Deviation</span>
      </div>
    </div>
  </div>
);

export default OverviewStats;
