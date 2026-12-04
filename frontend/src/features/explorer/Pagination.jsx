import React from 'react';

/** Page counter and previous / next buttons. */
const Pagination = ({ currentPage, totalPages, setCurrentPage, filteredAndSortedPlanets }) => (
  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs pt-4">
    <div className="text-exosignal-text-muted">
      Page <span className="text-white font-bold">{currentPage}</span> of{' '}
      <span className="text-white font-bold">{totalPages}</span> ({filteredAndSortedPlanets.length}{' '}
      total targets)
    </div>
    <div className="flex items-center space-x-2">
      <button
        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
        disabled={currentPage === 1}
        className="px-3 py-1.5 rounded-lg bg-space-inset border border-exosignal-cyan/30 text-white disabled:opacity-40 hover:bg-space-card"
      >
        ← Previous
      </button>
      <button
        onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
        disabled={currentPage >= totalPages}
        className="px-3 py-1.5 rounded-lg bg-space-inset border border-exosignal-cyan/30 text-white disabled:opacity-40 hover:bg-space-card"
      >
        Next →
      </button>
    </div>
  </div>
);

export default Pagination;
