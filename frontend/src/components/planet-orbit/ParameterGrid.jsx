import React from 'react';

/** The source note and the radius, temperature and period read from the archive. */
const ParameterGrid = ({ values, showNote }) => (
  <>
    {showNote && (
      <p className="text-[10px] text-exosignal-text-muted font-mono mb-1">
        Artistic illustration. Values below: NASA Exoplanet Archive via the API.
      </p>
    )}
    <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs bg-space-inset p-2.5 rounded-xl border border-exosignal-cyan/15">
      <div>
        <span className="text-[10px] text-exosignal-text-muted block">Radius</span>
        <span className="text-white font-bold">{values.radius}</span>
      </div>
      <div>
        <span className="text-[10px] text-exosignal-text-muted block">Equilibrium Temp</span>
        <span className="text-exosignal-cyan font-bold">{values.teq}</span>
      </div>
      <div>
        <span className="text-[10px] text-exosignal-text-muted block">Period</span>
        <span className="text-emerald-400 font-bold">{values.period}</span>
      </div>
    </div>
  </>
);

export default ParameterGrid;
