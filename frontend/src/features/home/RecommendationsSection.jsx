import React from 'react';
import { Link } from 'react-router-dom';
import SectionHeading from './SectionHeading';
import TargetCard from './TargetCard';

/** Highly ranked planets that are not labelled as JWST targets. */
const RecommendationsSection = ({ newRecommendations }) => (
  <section className="space-y-5" data-testid="new-recommendations-section">
    <SectionHeading
      title="New recommendations (not labelled as JWST targets)"
      action={
        <Link
          to="/top-targets"
          className="text-sm font-semibold text-exosignal-cyan hover:underline whitespace-nowrap"
        >
          Full leaderboard →
        </Link>
      }
    >
      Highly ranked planets that our label set does not list as JWST targets. The label set is
      incomplete, so JWST may already have observed some of them.
    </SectionHeading>
    <div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5"
      data-testid="unobserved-targets-grid"
    >
      {newRecommendations.map((t) => (
        <TargetCard
          key={t.name}
          testId={`recommendation-${t.name}`}
          target={t}
          rankLabel={`Rank #${t.rank}`}
          scoreLabel="Score"
          accentText="text-exosignal-cyan"
          accentBorder="border-exosignal-cyan/20"
        />
      ))}
    </div>
  </section>
);

export default RecommendationsSection;
