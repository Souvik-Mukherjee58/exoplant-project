import React from 'react';
import SectionDivider from '../../components/SectionDivider';
import ShapWaterfall from '../../components/ShapWaterfall';

/** Section 02: the SHAP waterfall, or why there is none. */
const ExplainabilitySection = ({ planet }) => (
  <div className="space-y-4">
    <SectionDivider
      number="02"
      title="Linear SHAP Feature Attribution"
      subtitle="How each feature moved this planet's score (Lundberg & Lee 2017)"
      badge="ML EXPLAINABILITY"
      accent="purple"
    />

    <div className="divided-compartment">
      <div className="p-6">
        {planet.eligible_for_transmission === false ? (
          <p className="text-sm text-exosignal-text-secondary">
            No attribution: the model does not rank this planet (
            {planet.exclusion_reason || 'not eligible'}).
          </p>
        ) : (
          <ShapWaterfall
            planetName={planet.planet_name}
            mlRank={planet.priority_rank ?? planet.ml_rank}
            rankDelta={planet.rank_delta}
          />
        )}
      </div>
    </div>
  </div>
);

export default ExplainabilitySection;
