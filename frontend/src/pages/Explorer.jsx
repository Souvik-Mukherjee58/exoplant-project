import React from 'react';
import SectionDivider from '../components/SectionDivider';
import { useExplorer } from '../features/explorer/hooks/useExplorer';
import { MAX_ROWS } from '../features/explorer/constants';
import ExplorerHeader from '../features/explorer/ExplorerHeader';
import FilterPanel from '../features/explorer/FilterPanel';
import ShapInspector from '../features/explorer/ShapInspector';
import PlanetGrid from '../features/explorer/PlanetGrid';
import PlanetTable from '../features/explorer/PlanetTable';
import Pagination from '../features/explorer/Pagination';
import InspectModal from '../features/explorer/InspectModal';

const Explorer = () => {
  const {
    filters,
    setFilters,
    viewMode,
    setViewMode,
    currentPage,
    setCurrentPage,
    inspectingPlanet,
    setInspectingPlanet,
    shapTarget,
    setShapTarget,
    shapSearchInput,
    setShapSearchInput,
    toggleFavorite,
    isFavorite,
    planets,
    loading,
    error,
    refetch,
    handleFilterChange,
    handleQuickPreset,
    filteredAndSortedPlanets,
    totalPages,
    paginatedPlanets,
    activeShapPlanet,
  } = useExplorer();

  return (
    <div className="space-y-8">
      {/* Header */}
      <ExplorerHeader
        viewMode={viewMode}
        setViewMode={setViewMode}
        filters={filters}
        filteredAndSortedPlanets={filteredAndSortedPlanets}
        setShapTarget={setShapTarget}
      />

      {/* Section 01: Modern Filter HUD */}
      <FilterPanel
        filters={filters}
        setFilters={setFilters}
        handleFilterChange={handleFilterChange}
        handleQuickPreset={handleQuickPreset}
        setInspectingPlanet={setInspectingPlanet}
        filteredAndSortedPlanets={filteredAndSortedPlanets}
      />

      {/* Section 02: Results Rendering / SHAP Subfeature */}
      <div className="space-y-4">
        <SectionDivider
          number="02"
          title={
            viewMode === 'shap'
              ? 'Linear SHAP Model Interpretability Subfeature'
              : 'Catalog Targets'
          }
          subtitle={
            viewMode === 'shap'
              ? 'Search any exoplanet to inspect exact local feature contributions'
              : 'Paginated results with physical parameter profiles and ML priority scores'
          }
          badge={
            viewMode === 'shap'
              ? `SHAP INSPECTOR: ${shapTarget}`
              : planets.length === MAX_ROWS
                ? `FIRST ${MAX_ROWS} MATCHES LOADED (REFINE THE FILTERS FOR MORE)`
                : `${filteredAndSortedPlanets.length} MATCHING TARGETS`
          }
          accent={viewMode === 'shap' ? 'purple' : 'cyan'}
        />

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <div className="w-10 h-10 rounded-full border-4 border-exosignal-cyan/20 border-t-exosignal-cyan animate-spin"></div>
            <p className="text-xs font-mono text-exosignal-text-muted">
              Querying DuckDB In-Memory Parquet Database...
            </p>
          </div>
        ) : error ? (
          <div className="glass-panel p-8 text-center text-rose-400 font-mono text-xs space-y-3">
            <p>Failed to query catalog: {error}</p>
            <button onClick={() => refetch()} className="btn-secondary-glass text-xs">
              Retry Query
            </button>
          </div>
        ) : viewMode === 'shap' ? (
          /* ─── SHAP WATERFALL INSPECTOR SUBFEATURE ─── */
          <ShapInspector
            shapTarget={shapTarget}
            setShapTarget={setShapTarget}
            shapSearchInput={shapSearchInput}
            setShapSearchInput={setShapSearchInput}
            planets={planets}
            filters={filters}
            activeShapPlanet={activeShapPlanet}
          />
        ) : viewMode === 'grid' ? (
          /* ─── CARD GRID VIEW ─── */
          <PlanetGrid
            paginatedPlanets={paginatedPlanets}
            isFavorite={isFavorite}
            toggleFavorite={toggleFavorite}
            setInspectingPlanet={setInspectingPlanet}
          />
        ) : (
          /* ─── DATA TABLE VIEW ─── */
          <PlanetTable
            paginatedPlanets={paginatedPlanets}
            setInspectingPlanet={setInspectingPlanet}
          />
        )}

        {/* Pagination Controls */}
        {viewMode !== 'shap' && totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            setCurrentPage={setCurrentPage}
            filteredAndSortedPlanets={filteredAndSortedPlanets}
          />
        )}
      </div>

      {/* SHAP Waterfall Quick Inspection Modal */}
      {inspectingPlanet && (
        <InspectModal
          inspectingPlanet={inspectingPlanet}
          setInspectingPlanet={setInspectingPlanet}
        />
      )}
    </div>
  );
};

export default Explorer;
