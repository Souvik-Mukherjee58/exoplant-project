import React from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { useHomeData } from '../features/home/hooks/useHomeData';
import HeroSection from '../features/home/HeroSection';
import GlanceSection from '../features/home/GlanceSection';
import WeightsSection from '../features/home/WeightsSection';
import LabelledTargetsSection from '../features/home/LabelledTargetsSection';
import RecommendationsSection from '../features/home/RecommendationsSection';
import HowItWorksSection from '../features/home/HowItWorksSection';
import OverviewLoading from '../features/home/OverviewLoading';
import OverviewError from '../features/home/OverviewError';

// Backward compatibility: productionMetrics used to be defined in this file and is imported from here.
export { productionMetrics } from '../features/home/productionMetrics';

// The chart library is only needed for this chart: it loads in its own chunk, after the page.
const ModelWeightsChart = lazyWithRetry(() => import('../components/ModelWeightsChart'));

const Home = () => {
  const {
    loading,
    error,
    retry,
    stats,
    benchmark,
    featureImportances,
    featureChartData,
    featureSummary,
    productionModel,
    labelledTargets,
    newRecommendations,
    insideHz,
    apText,
  } = useHomeData();

  if (error) return <OverviewError error={error} onRetry={retry} />;
  if (loading) return <OverviewLoading />;

  return (
    <div className="space-y-16">
      {/* 1. Hero */}
      <HeroSection stats={stats} />

      {/* 2. At a glance */}
      <GlanceSection
        stats={stats}
        apText={apText}
        productionModel={productionModel}
        benchmark={benchmark}
        insideHz={insideHz}
        featureImportances={featureImportances}
      />

      {/* 3. One chart: what drives the ranking */}
      <WeightsSection
        featureChartData={featureChartData}
        featureSummary={featureSummary}
        ModelWeightsChart={ModelWeightsChart}
      />

      {/* 4. Labelled JWST targets */}
      <LabelledTargetsSection labelledTargets={labelledTargets} />

      {/* 5. New recommendations */}
      <RecommendationsSection newRecommendations={newRecommendations} />

      {/* 6. How it works */}
      <HowItWorksSection />
    </div>
  );
};

export default Home;
