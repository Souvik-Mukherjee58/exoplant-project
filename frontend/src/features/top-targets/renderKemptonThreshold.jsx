import React from 'react';

/** The TSM cutoff of a planet's size class, or the reason there is none. */
export const renderKemptonThreshold = (planet) => {
  const radius = Number(planet.planet_radius);
  if (!isNaN(radius) && radius > 10.0) {
    return (
      <span className="text-amber-400 italic text-[11px]">
        outside Kempton (2018) size classes — extrapolated
      </span>
    );
  }
  const threshold = planet.tsm_threshold;
  if (threshold == null) {
    return (
      <span className="text-slate-400 italic text-[11px]">size-class threshold unavailable</span>
    );
  }
  if (planet.tsm == null) {
    return <span className="text-slate-400 italic text-[11px]">TSM not computable</span>;
  }
  const passes = planet.tsm >= threshold;
  return (
    <span className={passes ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
      ≥ {threshold} ({passes ? 'Passes' : 'Under'})
    </span>
  );
};
