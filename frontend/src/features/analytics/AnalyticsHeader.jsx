import React from 'react';

/** Title and data source. */
const AnalyticsHeader = () => (
  <div className="border-b border-exosignal-cyan/20 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
    <div>
      <div className="text-xs font-mono text-exosignal-cyan uppercase tracking-wider font-bold mb-1">
        Astronomical Population Analytics
      </div>
      <h1 className="text-3xl font-black text-white font-display">Exoplanet Population</h1>
      <p className="text-sm text-exosignal-text-secondary mt-1 max-w-2xl">
        Distributions, habitable zone representation, detection technique breakdowns, and
        unsupervised anomaly clustering across the archive catalog.
      </p>
    </div>
    <div className="text-xs font-mono text-exosignal-cyan bg-space-inset px-3 py-1.5 rounded-xl border border-exosignal-cyan/20">
      Source: NASA Exoplanet Archive
    </div>
  </div>
);

export default AnalyticsHeader;
