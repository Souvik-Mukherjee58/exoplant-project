import React from 'react';
import SectionDivider from '../../components/SectionDivider';
import {
  formatRadius,
  formatMass,
  formatPeriod,
  formatTemperature,
  formatDistance,
  formatAnomaly,
} from '../../utils/formatters';
import { massLabel } from './massLabel';
import { getDynamicExplanation } from './planetInsights';

/** Section 01: planet and host-star parameters and the ranking summary. */
const OverviewSection = ({ planet }) => (
  <div className="space-y-6">
    <SectionDivider
      number="01"
      title="Planet and host star"
      subtitle="Physical parameters from the NASA Exoplanet Archive"
      badge="TELEMETRY"
      accent="cyan"
    />

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Planet Specs Compartment */}
      <div className="divided-compartment">
        <div className="compartment-header">
          <div className="flex items-center space-x-2">
            <span className="text-base">🪐</span>
            <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider text-exosignal-cyan">
              Planetary Physical Parameters
            </h3>
          </div>
          <span className="text-[10px] font-mono text-exosignal-text-muted">EXOPLANET ARCHIVE</span>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div className="bg-space-inset p-3.5 rounded-xl border border-exosignal-cyan/15">
              <span className="text-exosignal-text-muted block text-[10px]">Radius</span>
              <span className="text-white font-bold text-sm">
                {planet.planet_radius !== null &&
                planet.planet_radius !== undefined &&
                !isNaN(planet.planet_radius) ? (
                  formatRadius(planet.planet_radius)
                ) : (
                  <span
                    title="Parameter not reported in NASA Exoplanet Archive"
                    className="text-slate-400 italic text-xs cursor-help"
                  >
                    not in archive
                  </span>
                )}
              </span>
            </div>
            <div className="bg-space-inset p-3.5 rounded-xl border border-exosignal-cyan/15">
              <span className="text-exosignal-text-muted block text-[10px]">
                {massLabel(planet)}
              </span>
              <span className="text-white font-bold text-sm">
                {planet.planet_mass !== null &&
                planet.planet_mass !== undefined &&
                !isNaN(planet.planet_mass) ? (
                  formatMass(planet.planet_mass)
                ) : (
                  <span
                    title="Parameter not reported in NASA Exoplanet Archive"
                    className="text-slate-400 italic text-xs cursor-help"
                  >
                    not in archive
                  </span>
                )}
              </span>
            </div>
            <div className="bg-space-inset p-3.5 rounded-xl border border-exosignal-cyan/15">
              <span className="text-exosignal-text-muted block text-[10px]">Orbital Period</span>
              <span className="text-white font-bold text-sm">
                {planet.orbital_period !== null &&
                planet.orbital_period !== undefined &&
                !isNaN(planet.orbital_period) ? (
                  formatPeriod(planet.orbital_period)
                ) : (
                  <span
                    title="Parameter not reported in NASA Exoplanet Archive"
                    className="text-slate-400 italic text-xs cursor-help"
                  >
                    not in archive
                  </span>
                )}
              </span>
            </div>
            <div className="bg-space-inset p-3.5 rounded-xl border border-exosignal-cyan/15">
              <span className="text-exosignal-text-muted block text-[10px]">Equilibrium Temp</span>
              <span className="text-white font-bold text-sm">
                {planet.equilibrium_temperature !== null &&
                planet.equilibrium_temperature !== undefined &&
                !isNaN(planet.equilibrium_temperature) ? (
                  formatTemperature(planet.equilibrium_temperature)
                ) : (
                  <span
                    title="Parameter not reported in NASA Exoplanet Archive"
                    className="text-slate-400 italic text-xs cursor-help"
                  >
                    not in archive
                  </span>
                )}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stellar Specs Compartment */}
      <div className="divided-compartment">
        <div className="compartment-header">
          <div className="flex items-center space-x-2">
            <span className="text-base">⭐</span>
            <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider text-exosignal-purple-light">
              Host Star & Observation Geometry
            </h3>
          </div>
          <span className="text-[10px] font-mono text-exosignal-text-muted">
            STELLAR PROVENANCE
          </span>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div className="bg-space-inset p-3.5 rounded-xl border border-purple-500/15">
              <span className="text-exosignal-text-muted block text-[10px]">Stellar Radius</span>
              <span className="text-white font-bold text-sm">
                {planet.stellar_radius ? (
                  `${planet.stellar_radius.toFixed(2)} R☉`
                ) : (
                  <span
                    title="Parameter not reported in NASA Exoplanet Archive"
                    className="text-slate-400 italic text-xs cursor-help"
                  >
                    not in archive
                  </span>
                )}
              </span>
            </div>
            <div className="bg-space-inset p-3.5 rounded-xl border border-purple-500/15">
              <span className="text-exosignal-text-muted block text-[10px]">Stellar Temp</span>
              <span className="text-white font-bold text-sm">
                {planet.stellar_effective_temperature ? (
                  `${Math.round(planet.stellar_effective_temperature)} K`
                ) : (
                  <span
                    title="Parameter not reported in NASA Exoplanet Archive"
                    className="text-slate-400 italic text-xs cursor-help"
                  >
                    not in archive
                  </span>
                )}
              </span>
            </div>
            <div className="bg-space-inset p-3.5 rounded-xl border border-purple-500/15">
              <span className="text-exosignal-text-muted block text-[10px]">Distance</span>
              <span className="text-white font-bold text-sm">
                {formatDistance(planet.distance)}
              </span>
            </div>
            <div className="bg-space-inset p-3.5 rounded-xl border border-purple-500/15">
              <span className="text-exosignal-text-muted block text-[10px]">Anomaly Score</span>
              <span className="text-amber-400 font-bold text-sm">
                {formatAnomaly(planet.anomaly_score)}
              </span>
              <span className="text-[10px] text-exosignal-text-muted block mt-1">
                Statistical outlier score (exploratory). Not evidence of life or of anything
                artificial.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* Dynamic Scientific Narrative Compartment */}
    <div className="divided-compartment">
      <div className="compartment-header">
        <h3 className="text-base font-bold text-white font-display">Ranking Summary</h3>
        <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-exosignal-cyan/15 text-exosignal-cyan border border-exosignal-cyan/30">
          SCIENTIFIC RATIONALE
        </span>
      </div>
      <div className="p-6">
        <p className="text-sm text-exosignal-text-secondary leading-relaxed font-sans">
          {getDynamicExplanation(planet)}
        </p>
      </div>
    </div>
  </div>
);

export default OverviewSection;
