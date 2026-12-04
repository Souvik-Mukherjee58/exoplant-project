import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { usePlanetDetail } from '../hooks/usePlanets';
import SegmentedTabs from '../components/SegmentedTabs';
import PlanetHero from '../features/planet-detail/PlanetHero';
import OverviewSection from '../features/planet-detail/OverviewSection';
import ExplainabilitySection from '../features/planet-detail/ExplainabilitySection';
import ProtocolsSection from '../features/planet-detail/ProtocolsSection';
import { getSuggestedObservations } from '../features/planet-detail/planetInsights';

// Backward compatibility: massLabel used to be defined in this file and is imported from here.
export { massLabel } from '../features/planet-detail/massLabel';

const PlanetDetail = () => {
  const { planetName } = useParams();
  const { planet, loading, error, refetch } = usePlanetDetail(planetName);
  const [activeTab, setActiveTab] = useState('overview');

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center space-y-4 font-mono">
        <div className="w-12 h-12 rounded-full border-4 border-exosignal-cyan/20 border-t-exosignal-cyan animate-spin"></div>
        <p className="text-xs text-exosignal-text-muted">
          Loading astrophysical parameters & Linear SHAP attributions...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-panel p-8 text-center text-rose-400 font-mono text-xs space-y-3">
        <p>Target retrieval error: {error}</p>
        <button onClick={() => refetch()} className="btn-secondary-glass text-xs">
          Retry Target
        </button>
        <Link to="/explorer" className="btn-secondary-glass text-xs inline-block">
          ← Back to Explorer
        </Link>
      </div>
    );
  }

  if (!planet) {
    return (
      <div className="glass-panel p-8 text-center text-exosignal-text-muted font-mono text-xs">
        Planet target not found in active catalog.
      </div>
    );
  }

  const currentRank = planet.priority_rank ?? planet.ml_rank;
  const currentScore = planet.priority_score;
  const heurScore =
    planet.heuristic_habitability_score ??
    planet.habitability_heuristic ??
    planet.target_priority_score;

  const detailTabs = [
    { id: 'overview', label: 'Planetary Specs', icon: '🪐' },
    {
      id: 'explainability',
      label: 'Linear SHAP Attribution',
      icon: '🌲',
      badge: currentRank ? `#${currentRank}` : undefined,
    },
    {
      id: 'protocols',
      label: 'Observation Protocols',
      icon: '🔭',
      badge: getSuggestedObservations(planet).length,
    },
    { id: 'all', label: 'Full Target Dossier', icon: '📑' },
  ];

  const showAll = activeTab === 'all';

  return (
    <div className="space-y-8">
      {/* Target Hero Header with 3D Planetary Animation */}
      <PlanetHero
        planet={planet}
        currentRank={currentRank}
        currentScore={currentScore}
        heurScore={heurScore}
      />

      {/* Tab Division Rail */}
      <div>
        <SegmentedTabs tabs={detailTabs} activeTab={activeTab} onChange={setActiveTab} />
      </div>

      {/* SECTION 1: Physical Parameters & Narrative */}
      {(showAll || activeTab === 'overview') && <OverviewSection planet={planet} />}

      {/* SECTION 2: Linear SHAP Interpretability Waterfall */}
      {(showAll || activeTab === 'explainability') && <ExplainabilitySection planet={planet} />}

      {/* SECTION 3: Suggested Follow-up Strategies */}
      {(showAll || activeTab === 'protocols') && <ProtocolsSection planet={planet} />}
    </div>
  );
};

export default PlanetDetail;
