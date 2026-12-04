import React from 'react';
import SectionHeading from './SectionHeading';
import StatCard from './StatCard';

/** Four key numbers. */
const GlanceSection = ({
  stats,
  apText,
  productionModel,
  benchmark,
  insideHz,
  featureImportances,
}) => (
  <section className="space-y-5">
    <SectionHeading title="At a glance" />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        label="Planets in the catalogue"
        value={stats?.total_planets?.toLocaleString() || '—'}
        note="From the NASA Exoplanet Archive"
        accent="border-exosignal-cyan/30"
      />
      <StatCard
        label="Model quality (average precision)"
        value={<span className="text-xl sm:text-2xl">{apText}</span>}
        valueClass="text-exosignal-cyan"
        note={
          productionModel ? (
            <>
              Recall@50{' '}
              {typeof productionModel['recall@50'] === 'number'
                ? productionModel['recall@50'].toFixed(3)
                : '—'}{' '}
              · {benchmark?.n_positives ?? '—'} labels, not yet human-verified
            </>
          ) : (
            'Evaluation results not loaded'
          )
        }
        accent="border-exosignal-cyan/30"
      />
      <StatCard
        label="Inside the habitable zone"
        value={insideHz ? insideHz.value.toLocaleString() : '—'}
        valueClass="text-emerald-400"
        note={
          insideHz
            ? `${insideHz.percentage}% of the catalogue. An orbital distance range, not evidence of water or life`
            : 'Habitable zone data not loaded'
        }
        accent="border-emerald-500/30"
      />
      <StatCard
        label="Features explained per planet"
        value={
          featureImportances?.total_features ?? featureImportances?.all_features?.length ?? '—'
        }
        valueClass="text-exosignal-purple-light"
        note="Every score is split into exact per-feature contributions (linear SHAP)"
        accent="border-exosignal-purple/30"
      />
    </div>
  </section>
);

export default GlanceSection;
