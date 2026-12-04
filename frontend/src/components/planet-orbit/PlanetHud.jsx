import React from 'react';

/** Floating name badge (top left) and transit-depth chip (bottom right) over the canvas. */
const PlanetHud = ({ planet, transitDepth }) => (
  <>
    {/* Floating Planetary HUD Badge - positioned cleanly in top-left */}
    <div className="absolute top-2 left-2 pointer-events-none bg-space-overlay border border-exosignal-cyan/30 rounded-xl px-2.5 py-1 backdrop-blur-md font-mono text-[11px] shadow-lg max-w-[55%] z-10">
      <div className="text-exosignal-cyan font-bold tracking-wider flex items-center space-x-1.5 truncate">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
        <span className="truncate">{planet.name}</span>
      </div>
      <div className="text-[10px] text-exosignal-text-muted mt-0.5 truncate">{planet.type}</div>
    </div>
    {/* Orbiting Transit Telemetry Chip - positioned cleanly in bottom-right */}
    <div className="absolute bottom-2 right-2 pointer-events-none bg-space-overlay border border-exosignal-cyan/30 rounded-xl px-2.5 py-1 backdrop-blur-md font-mono text-[10px] text-right max-w-[40%] z-10">
      <span className="text-exosignal-text-muted block text-[9px]">(Rp/R★)²</span>
      <span className="text-emerald-400 font-bold text-xs">{transitDepth}</span>
    </div>
  </>
);

export default PlanetHud;
