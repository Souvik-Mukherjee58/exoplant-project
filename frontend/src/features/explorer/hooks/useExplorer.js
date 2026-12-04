import { useState, useMemo } from 'react';
import { usePlanets } from '../../../hooks/usePlanets';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { useFavorites } from '../../../context/FavoritesContext';
import { MAX_ROWS, ITEMS_PER_PAGE, normalizeStr } from '../constants';

/** The filters, view mode, pagination and SHAP target of the Explorer, and the planets they select. */
export const useExplorer = () => {
  const [filters, setFilters] = useState({
    name: '',
    minPriority: 0,
    maxPriority: 100,
    hzStatus: 'All',
    sortBy: 'priority',
    sortOrder: 'desc',
    terrestrialOnly: false,
  });
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table' | 'shap'
  const [currentPage, setCurrentPage] = useState(1);
  const [inspectingPlanet, setInspectingPlanet] = useState(null);
  const [shapTarget, setShapTarget] = useState('Kepler-452 b');
  const [shapSearchInput, setShapSearchInput] = useState('');
  const { toggleFavorite, isFavorite } = useFavorites();

  // Typing and dragging send one request when the input settles, not one per keystroke or slider step.
  const debouncedName = useDebouncedValue(filters.name, 250);
  const debouncedMin = useDebouncedValue(filters.minPriority, 250);
  const debouncedMax = useDebouncedValue(filters.maxPriority, 250);

  const queryParams = useMemo(() => {
    const params = { limit: MAX_ROWS };
    if (debouncedName && debouncedName.trim()) {
      params.q = debouncedName.trim();
    }
    if (filters.hzStatus && filters.hzStatus !== 'All') {
      params.hz_status = filters.hzStatus;
    }
    const minP = Number(debouncedMin);
    const maxP = Number(debouncedMax);
    if (!isNaN(minP) && !isNaN(maxP) && minP <= maxP) {
      params.min_priority = minP;
      params.max_priority = maxP;
    }
    return params;
  }, [debouncedName, filters.hzStatus, debouncedMin, debouncedMax]);

  const { planets, loading, error, refetch } = usePlanets(queryParams);

  const handleFilterChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setCurrentPage(1);
  };

  const handleQuickPreset = (preset) => {
    if (preset === 'hz') {
      setFilters((prev) => ({ ...prev, hzStatus: 'Inside HZ', minPriority: 60 }));
    } else if (preset === 'superEarth') {
      setFilters((prev) => ({ ...prev, terrestrialOnly: true }));
    } else if (preset === 'top') {
      setFilters((prev) => ({ ...prev, minPriority: 80, hzStatus: 'All' }));
    } else if (preset === 'reset') {
      setFilters({
        name: '',
        minPriority: 0,
        maxPriority: 100,
        hzStatus: 'All',
        sortBy: 'priority',
        sortOrder: 'desc',
        terrestrialOnly: false,
      });
    }
    setCurrentPage(1);
  };

  const filteredAndSortedPlanets = useMemo(() => {
    return [...planets]
      .filter((p) => {
        const query = filters.name.trim();
        const nameMatch =
          !query ||
          p.planet_name?.toLowerCase().includes(query.toLowerCase()) ||
          normalizeStr(p.planet_name).includes(normalizeStr(query));
        const hzMatch = filters.hzStatus === 'All' || p.hz_status === filters.hzStatus;
        const pScore = p.priority_score;
        const priorityMatch =
          pScore != null
            ? pScore >= filters.minPriority && pScore <= filters.maxPriority
            : Number(filters.minPriority) === 0;
        const terrestrialMatch =
          !filters.terrestrialOnly || (p.planet_radius && p.planet_radius <= 1.8);
        return nameMatch && hzMatch && priorityMatch && terrestrialMatch;
      })
      .sort((a, b) => {
        const valA =
          filters.sortBy === 'priority'
            ? a.priority_score ?? (filters.sortOrder === 'asc' ? Infinity : -Infinity)
            : a.anomaly_score ?? (filters.sortOrder === 'asc' ? Infinity : -Infinity);
        const valB =
          filters.sortBy === 'priority'
            ? b.priority_score ?? (filters.sortOrder === 'asc' ? Infinity : -Infinity)
            : b.anomaly_score ?? (filters.sortOrder === 'asc' ? Infinity : -Infinity);
        return filters.sortOrder === 'asc' ? valA - valB : valB - valA;
      });
  }, [planets, filters]);

  const totalPages = Math.ceil(filteredAndSortedPlanets.length / ITEMS_PER_PAGE);
  const paginatedPlanets = filteredAndSortedPlanets.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const activeShapPlanet = useMemo(() => {
    return planets.find((p) => normalizeStr(p.planet_name) === normalizeStr(shapTarget)) || null;
  }, [planets, shapTarget]);

  return {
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
  };
};
