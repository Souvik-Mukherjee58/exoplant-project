import React from 'react';
import { useQuickSearch } from './quick-search/useQuickSearch';
import { useModalBehaviour } from './quick-search/useModalBehaviour';
import { SearchHeader, SuggestionChips, Footer } from './quick-search/Chrome';
import ShapView from './quick-search/ShapView';
import ResultsList from './quick-search/ResultsList';
import { NoResults, SearchHint } from './quick-search/EmptyStates';

export const QuickSearchModal = ({ isOpen, onClose }) => {
  const { inputRef, modalRef } = useModalBehaviour(isOpen);
  const {
    query,
    setQuery,
    results,
    loading,
    selectedIndex,
    setSelectedIndex,
    activeShapPlanet,
    setActiveShapPlanet,
    openDossier,
    openCatalog,
  } = useQuickSearch(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Quick Search Modal"
    >
      {/* Modal Container */}
      <div
        ref={modalRef}
        className="relative w-full max-w-2xl bg-space-dark border border-exosignal-cyan/40 rounded-2xl shadow-[0_0_50px_rgba(6,182,212,0.25)] overflow-hidden flex flex-col max-h-[85vh]"
      >
        {/* Header / Search Input */}
        <SearchHeader
          inputRef={inputRef}
          query={query}
          setQuery={setQuery}
          loading={loading}
          onClose={onClose}
        />

        {/* Suggested Quick Chips */}
        <SuggestionChips setQuery={setQuery} />

        {/* Content Body */}
        <div className="p-4 overflow-y-auto flex-1 space-y-3">
          {/* Active SHAP Inspector View if selected */}
          {activeShapPlanet ? (
            <ShapView
              planetName={activeShapPlanet}
              onOpenCatalog={openCatalog}
              onBack={() => setActiveShapPlanet(null)}
            />
          ) : results.length > 0 ? (
            <ResultsList
              results={results}
              selectedIndex={selectedIndex}
              onSelect={setSelectedIndex}
              onShap={setActiveShapPlanet}
              onDossier={openDossier}
            />
          ) : query.trim() && !loading ? (
            <NoResults query={query} />
          ) : (
            <SearchHint />
          )}
        </div>

        {/* Footer info */}
        <Footer />
      </div>
    </div>
  );
};

export default QuickSearchModal;
