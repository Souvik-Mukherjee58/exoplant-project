import React from 'react';
import ResultRow from './ResultRow';

/** The heading and the rows of the matching targets. */
const ResultsList = ({ results, selectedIndex, onSelect, onShap, onDossier }) => (
  <div className="space-y-2">
    <div className="text-[11px] font-mono text-exosignal-text-muted uppercase">
      Matching Targets ({results.length}) — Use ↑↓ to navigate, Enter to select
    </div>
    {results.map((planet, idx) => (
      <ResultRow
        key={planet.planet_name}
        planet={planet}
        isSelected={idx === selectedIndex}
        onSelect={() => onSelect(idx)}
        onShap={() => onShap(planet.planet_name)}
        onDossier={() => onDossier(planet.planet_name)}
      />
    ))}
  </div>
);

export default ResultsList;
