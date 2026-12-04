import React from 'react';
import { Link } from 'react-router-dom';
import SectionHeading from './SectionHeading';

/** The five pipeline steps. */
const HowItWorksSection = () => (
  <section className="space-y-5">
    <SectionHeading
      title="How it works"
      action={
        <Link
          to="/methodology"
          className="text-sm font-semibold text-exosignal-cyan hover:underline whitespace-nowrap"
        >
          Full methodology →
        </Link>
      }
    >
      From archive data to a ranked list. ExoSignal does not plan or schedule observations.
    </SectionHeading>
    <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {[
        [
          'Ingest',
          'NASA archive data, validated and deduplicated. Missing masses use an empirical mass-radius relation (a known limitation for large planets).',
        ],
        [
          'Derive features',
          'Spectroscopy metrics (TSM / ESM, Kempton et al. 2018), scale height, insolation and infrared brightness.',
        ],
        [
          'Rank',
          'A regularized logistic regression, evaluated with host-grouped cross-validation.',
        ],
        [
          'Serve',
          'DuckDB queries the catalogue straight from a Parquet file, behind a FastAPI API.',
        ],
        [
          'Explain',
          'Per-planet feature contributions, side-by-side comparisons, and a model registry with checksums.',
        ],
      ].map(([title, text], i) => (
        <li key={title} className="bg-space-inset p-4 rounded-xl border border-slate-800 space-y-2">
          <div className="text-xs font-mono font-bold text-exosignal-cyan">
            {String(i + 1).padStart(2, '0')}
          </div>
          <h3 className="font-bold text-white text-sm">{title}</h3>
          <p className="text-xs text-exosignal-text-secondary leading-relaxed">{text}</p>
        </li>
      ))}
    </ol>
  </section>
);

export default HowItWorksSection;
