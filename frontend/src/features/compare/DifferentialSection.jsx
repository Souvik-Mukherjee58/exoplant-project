import React from 'react';
import DifferentialSHAPComparison from '../../components/DifferentialSHAPComparison';
import SectionDivider from '../../components/SectionDivider';

/** Section 02: the SHAP difference of the first two targets. */
const DifferentialSection = ({ selectedPlanets }) => (
  <div className="space-y-4 pt-2">
    <SectionDivider
      number="02"
      title="Linear SHAP Differential Feature Impact (Δφ)"
      subtitle={`Attributions of ${selectedPlanets[0].planet_name} minus those of ${selectedPlanets[1].planet_name}`}
      badge="DIFFERENTIAL SHAP"
      accent="purple"
    />

    <div className="divided-compartment p-5">
      <DifferentialSHAPComparison
        planetA={selectedPlanets[0].planet_name}
        planetB={selectedPlanets[1].planet_name}
      />
    </div>
  </div>
);

export default DifferentialSection;
