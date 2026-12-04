import React from 'react';
import SectionHeading from './SectionHeading';
import TargetCard from './TargetCard';

/** Labelled JWST targets and their out-of-fold ranks. */
const LabelledTargetsSection = ({ labelledTargets }) => (
  <section className="space-y-5" data-testid="golden-benchmark-section">
    <SectionHeading title="Labelled JWST targets: where our model ranks them">
      Out-of-fold ranks of planets that our label set lists as JWST targets. No label has been
      human-verified yet, so these results are provisional.
    </SectionHeading>
    <div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5"
      data-testid="golden-targets-grid"
    >
      {labelledTargets.map((t) => (
        <TargetCard
          key={t.name}
          testId={`golden-target-${t.name}`}
          target={t}
          rankLabel={`OOF Rank #${t.oofRank}`}
          scoreLabel="Out-of-fold score"
          accentText="text-emerald-400"
          accentBorder="border-emerald-500/20"
        />
      ))}
    </div>
  </section>
);

export default LabelledTargetsSection;
