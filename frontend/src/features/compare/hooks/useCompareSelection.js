import { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePlanets } from '../../../hooks/usePlanets';

/** The planets chosen for comparison (from the address or a default pair), the catalogue filter and its toggles. */
export const useCompareSelection = () => {
  const [searchParams] = useSearchParams();
  const planetsParams = useMemo(() => ({ limit: 500 }), []);
  const { planets: availablePlanets, error, refetch } = usePlanets(planetsParams);
  const [selectedPlanets, setSelectedPlanets] = useState([]);
  const [selectorSearch, setSelectorSearch] = useState('');
  // The starting selection is applied once. A ref survives StrictMode's second run of the effect, so emptying the
  // selection afterwards is respected instead of bringing the default pair back.
  const startingSelectionApplied = useRef(false);

  // Handle URL query parameters (e.g. /compare?planet_a=TOI-700%20d&planet_b=TRAPPIST-1%20e)
  useEffect(() => {
    if (
      availablePlanets &&
      availablePlanets.length > 0 &&
      selectedPlanets.length === 0 &&
      !startingSelectionApplied.current
    ) {
      const urlA = searchParams.get('planet_a');
      const urlB = searchParams.get('planet_b');
      const initial = [];

      if (urlA) {
        const foundA = availablePlanets.find(
          (p) => p.planet_name.toLowerCase() === urlA.toLowerCase()
        );
        if (foundA) initial.push(foundA);
      }
      if (urlB) {
        const foundB = availablePlanets.find(
          (p) => p.planet_name.toLowerCase() === urlB.toLowerCase()
        );
        if (foundB) initial.push(foundB);
      }

      if (initial.length > 0) {
        startingSelectionApplied.current = true;
        setSelectedPlanets(initial);
      } else {
        // Default to TOI-700 d and TRAPPIST-1 e if available
        const defaultA =
          availablePlanets.find((p) => p.planet_name === 'TOI-700 d') || availablePlanets[0];
        const defaultB =
          availablePlanets.find((p) => p.planet_name === 'TRAPPIST-1 e') || availablePlanets[1];
        if (defaultA && defaultB) {
          startingSelectionApplied.current = true;
          setSelectedPlanets([defaultA, defaultB]);
        }
      }
    }
  }, [availablePlanets, searchParams, selectedPlanets.length]);

  const togglePlanetSelection = (planet) => {
    if (selectedPlanets.find((p) => p.planet_name === planet.planet_name)) {
      setSelectedPlanets(selectedPlanets.filter((p) => p.planet_name !== planet.planet_name));
    } else {
      if (selectedPlanets.length < 4) {
        setSelectedPlanets([...selectedPlanets, planet]);
      }
    }
  };

  const filteredCatalogForSelection = useMemo(() => {
    if (!selectorSearch.trim()) return availablePlanets.slice(0, 30);
    return availablePlanets
      .filter((p) => p.planet_name.toLowerCase().includes(selectorSearch.toLowerCase()))
      .slice(0, 30);
  }, [availablePlanets, selectorSearch]);

  return {
    error,
    refetch,
    selectedPlanets,
    selectorSearch,
    setSelectorSearch,
    togglePlanetSelection,
    filteredCatalogForSelection,
  };
};
