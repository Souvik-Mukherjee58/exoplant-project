import React, { useState } from 'react';
import { useShapExplanation } from './shap-waterfall/useShapExplanation';
import { deriveWaterfall } from './shap-waterfall/deriveWaterfall';
import { WaterfallLoading, WaterfallError } from './shap-waterfall/WaterfallStates';
import WaterfallHeader from './shap-waterfall/WaterfallHeader';
import DecompositionSummary from './shap-waterfall/DecompositionSummary';
import WaterfallList from './shap-waterfall/WaterfallList';

/**
 * Linear SHAP Interpretability Waterfall (Lundberg & Lee 2017, NeurIPS)
 * Decomposes regularized logistic regression predictions into exact additive feature
 * contributions in log-odds units (Δ log-odds), alongside the base value, final logit,
 * and converted percentile rank score.
 */
export const ShapWaterfall = ({ planetName, mlRank, rankDelta }) => {
  const { explanation, loading, error } = useShapExplanation(planetName);
  const [viewMode, setViewMode] = useState('summary'); // 'summary' or 'full'

  if (loading) return <WaterfallLoading />;
  if (error || !explanation) return <WaterfallError error={error} />;

  const {
    convertedPercentile,
    baseLogit,
    sumShap,
    finalLogit,
    residual,
    full_waterfall,
    displayedItems,
    maxAbsShap,
  } = deriveWaterfall(explanation, viewMode);

  return (
    <section className="bg-space-darker rounded-lg border border-exosignal-cyan/30 p-8">
      <WaterfallHeader mlRank={mlRank} rankDelta={rankDelta} />
      <DecompositionSummary
        explanation={explanation}
        baseLogit={baseLogit}
        sumShap={sumShap}
        finalLogit={finalLogit}
        residual={residual}
        convertedPercentile={convertedPercentile}
      />
      <WaterfallList
        viewMode={viewMode}
        setViewMode={setViewMode}
        full_waterfall={full_waterfall}
        displayedItems={displayedItems}
        maxAbsShap={maxAbsShap}
      />
    </section>
  );
};

export default ShapWaterfall;
