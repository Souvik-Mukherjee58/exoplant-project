import React from 'react';
import SectionDivider from '../../components/SectionDivider';
import { getSuggestedObservations } from './planetInsights';

/** Section 03: generic follow-up method suggestions. */
const ProtocolsSection = ({ planet }) => (
  <div className="space-y-4">
    <SectionDivider
      number="03"
      title="Possible Follow-Up Methods"
      subtitle="Generic method suggestions from catalogue parameters; not an observing plan"
      badge="MISSION STRATEGY"
      accent="emerald"
    />

    <div className="divided-compartment">
      <div className="compartment-header">
        <h3 className="text-base font-bold text-white font-display">Generic Method Suggestions</h3>
        <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          {getSuggestedObservations(planet).length} METHODS
        </span>
      </div>
      <div className="p-6">
        <div className="space-y-3">
          {getSuggestedObservations(planet).map((obs, idx) => (
            <div
              key={idx}
              className="bg-space-inset p-4 rounded-xl border border-exosignal-cyan/15 flex items-start space-x-3 hover:border-exosignal-cyan/40 transition-colors"
            >
              <span className="text-exosignal-cyan text-base mt-0.5">🔭</span>
              <div>
                <h4 className="font-bold text-white text-sm">{obs.title}</h4>
                <p className="text-xs text-exosignal-text-muted mt-1 leading-relaxed">{obs.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

export default ProtocolsSection;
