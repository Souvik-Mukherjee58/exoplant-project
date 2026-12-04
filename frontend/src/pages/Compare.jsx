import React from 'react';
import SectionDivider from '../components/SectionDivider';
import { useCompareSelection } from '../features/compare/hooks/useCompareSelection';
import CompareHeader from '../features/compare/CompareHeader';
import TargetSelector from '../features/compare/TargetSelector';
import PlanetCard from '../features/compare/PlanetCard';
import DifferentialSection from '../features/compare/DifferentialSection';
import EmptySelection from '../features/compare/EmptySelection';
import LoadError from '../features/compare/LoadError';

const Compare = () => {
  const {
    error,
    refetch,
    selectedPlanets,
    selectorSearch,
    setSelectorSearch,
    togglePlanetSelection,
    filteredCatalogForSelection,
  } = useCompareSelection();

  return (
    <div className="space-y-8">
      {/* Header */}
      <CompareHeader />

      {error ? (
        <LoadError error={error} onRetry={refetch} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Planet Selection Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            <TargetSelector
              selectedPlanets={selectedPlanets}
              selectorSearch={selectorSearch}
              setSelectorSearch={setSelectorSearch}
              togglePlanetSelection={togglePlanetSelection}
              filteredCatalogForSelection={filteredCatalogForSelection}
            />
          </div>

          {/* Comparison Displays */}
          <div className="lg:col-span-3 space-y-6">
            {selectedPlanets.length > 0 ? (
              <>
                {/* Section 01: Holographic Cards Grid */}
                <div className="space-y-4">
                  <SectionDivider
                    number="01"
                    title="Side-by-side parameters"
                    subtitle="Side-by-side comparison of bulk radii, orbital period, distance, and ranking score"
                    badge={`${selectedPlanets.length} TARGETS`}
                    accent="cyan"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    {selectedPlanets.map((planet, idx) => (
                      <PlanetCard key={planet.planet_name} planet={planet} idx={idx} />
                    ))}
                  </div>
                </div>

                {/* Section 02: Exact Differential Linear SHAP Breakdown */}
                {selectedPlanets.length >= 2 && (
                  <DifferentialSection selectedPlanets={selectedPlanets} />
                )}
              </>
            ) : (
              <EmptySelection />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Compare;
