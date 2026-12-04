import React from 'react';
import { reloadPage } from '../../components/ErrorBoundary';

export const WeightsPlaceholder = () => (
  <div className="h-72 w-full flex items-center justify-center text-sm text-exosignal-text-muted border border-dashed border-slate-800 rounded-xl">
    Loading model weights…
  </div>
);

/** The rest of the page stays usable when the chart's code cannot be downloaded or the chart fails. */
export const WeightsChartError = ({ retry }) => (
  <div
    role="alert"
    className="h-72 w-full flex flex-col items-center justify-center gap-3 text-sm text-exosignal-text-muted border border-dashed border-slate-800 rounded-xl text-center px-4"
  >
    <p>The model-weights chart could not be loaded.</p>
    <div className="flex flex-wrap justify-center gap-3">
      <button type="button" onClick={retry} className="btn-secondary-glass text-xs">
        Try again
      </button>
      <button type="button" onClick={reloadPage} className="btn-secondary-glass text-xs">
        Reload page
      </button>
    </div>
  </div>
);
