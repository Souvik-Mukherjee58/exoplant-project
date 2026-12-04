import React from 'react';
import SectionDivider from '../../components/SectionDivider';

/** Section 01: why targets are prioritised. */
const ContextSection = () => (
  <div className="space-y-4">
    <SectionDivider
      number="01"
      title="Why prioritise targets"
      subtitle="Telescope time for transmission and emission spectroscopy is limited"
      badge="CONTEXT"
      accent="cyan"
    />

    <div className="divided-compartment p-8 space-y-4">
      <h3 className="text-lg font-bold text-white font-display">Observational Time Scarcity</h3>
      <p className="text-sm text-exosignal-text-secondary leading-relaxed">
        Astronomical surveys like Kepler, K2, and TESS have identified thousands of confirmed
        exoplanets and candidates. However, observation time on premiere spectroscopic observatories
        (JWST, HST, and upcoming Extremely Large Telescopes) is intensely oversubscribed.
      </p>
      <p className="text-sm text-exosignal-text-secondary leading-relaxed">
        ExoSignal addresses this by fusing NASA Exoplanet Archive composite physical parameters with
        supervised regularized logistic regression models, columnar querying in DuckDB, and exact
        linear SHAP attribution to provide an exploratory target prioritization index.
      </p>
    </div>
  </div>
);

export default ContextSection;
