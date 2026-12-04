import React from 'react';
import { Suspense } from 'react';
import { Link } from 'react-router-dom';
import ErrorBoundary from '../../components/ErrorBoundary';
import SectionHeading from './SectionHeading';
import { WeightsPlaceholder, WeightsChartError } from './WeightsFallbacks';

/** The model-weights chart (loaded lazily by the page). */
const WeightsSection = ({ featureChartData, featureSummary, ModelWeightsChart }) => (
  <section className="space-y-5">
    <SectionHeading
      title="What drives the ranking"
      action={
        <Link
          to="/analytics"
          className="text-sm font-semibold text-exosignal-cyan hover:underline whitespace-nowrap"
        >
          More charts in Analytics →
        </Link>
      }
    >
      Weights of the ranking model (standardized coefficients). Green raises a planet&apos;s rank,
      red lowers it.
    </SectionHeading>

    <figure className="glass-panel p-6 border-exosignal-cyan/30">
      {featureChartData.length > 0 ? (
        <ErrorBoundary
          label="Model-weights chart"
          onRetry={ModelWeightsChart.retry}
          fallback={(props) => <WeightsChartError {...props} />}
        >
          <div
            className="h-72 w-full"
            role="img"
            aria-label={`Bar chart of model weights: ${featureSummary}`}
          >
            <Suspense fallback={<WeightsPlaceholder />}>
              <ModelWeightsChart data={featureChartData} />
            </Suspense>
          </div>
        </ErrorBoundary>
      ) : (
        <WeightsPlaceholder />
      )}
      {featureChartData[0] && (
        <figcaption className="mt-3 text-sm text-exosignal-text-secondary text-center">
          {featureChartData[0].feature} has the largest weight (
          {featureChartData[0].coefficient > 0 ? '+' : ''}
          {featureChartData[0].coefficient.toFixed(2)}).
        </figcaption>
      )}
    </figure>
  </section>
);

export default WeightsSection;
