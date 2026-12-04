import { useState, useMemo, useEffect, useCallback } from 'react';
import { planetsApi } from '../../../services/api';
import { useTopTargets } from '../../../hooks/usePlanets';
import { useFavorites } from '../../../context/FavoritesContext';

/** The tab, limit and observed toggle of the page, the planets they select and the top-10 chart data. */
export const useTopTargetsView = () => {
  const [activeTab, setActiveTab] = useState('unobserved'); // 'unobserved' | 'validation'
  const [limit, setLimit] = useState(25);
  const [includeObserved, setIncludeObserved] = useState(false);
  const { toggleFavorite, isFavorite } = useFavorites();

  // Candidate top targets (defaults to unobserved, toggled to all eligible)
  const {
    planets: candidateTargets,
    loading: loadingCandidates,
    error: errorCandidates,
    refetch: refetchCandidates,
  } = useTopTargets(limit, !includeObserved);

  // Validation known JWST targets (OOF evaluation)
  const [knownTargets, setKnownTargets] = useState([]);
  const [loadingKnown, setLoadingKnown] = useState(false);
  const [errorKnown, setErrorKnown] = useState(null);

  const fetchKnownTargets = useCallback(async () => {
    setLoadingKnown(true);
    setErrorKnown(null);
    try {
      const data = await planetsApi.getKnownTargets();
      setKnownTargets(data || []);
    } catch (err) {
      console.error('Failed to load known targets:', err);
      setErrorKnown('Failed to load known JWST targets');
    } finally {
      setLoadingKnown(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'validation' && knownTargets.length === 0) {
      fetchKnownTargets();
    }
  }, [activeTab, knownTargets.length, fetchKnownTargets]);

  // Current view dataset
  const activePlanets = useMemo(() => {
    if (activeTab === 'validation') {
      return knownTargets.slice(0, limit);
    }
    return candidateTargets?.slice(0, limit) || [];
  }, [activeTab, knownTargets, candidateTargets, limit]);

  const loading = activeTab === 'validation' ? loadingKnown : loadingCandidates;
  const error = activeTab === 'validation' ? errorKnown : errorCandidates;
  const retry = activeTab === 'validation' ? fetchKnownTargets : refetchCandidates;

  const podium = activePlanets.slice(0, 3);

  // Top 10 chart data
  const top10ChartData = useMemo(() => {
    if (!activePlanets || activePlanets.length === 0) return [];
    return activePlanets.slice(0, 10).map((p, idx) => {
      const rankNum =
        activeTab === 'validation'
          ? p.oof_ml_rank ?? idx + 1
          : includeObserved
            ? p.priority_rank ?? idx + 1
            : p.unobserved_rank ?? p.priority_rank ?? idx + 1;
      const tsmVal = p.tsm != null ? Number(p.tsm.toFixed(1)) : null;
      const isExtrapolated = Number(p.planet_radius) > 10.0;
      const tsmThresh =
        isExtrapolated || p.tsm_threshold == null ? null : Number(p.tsm_threshold.toFixed(1));
      return {
        name: p.planet_name,
        rank: `#${rankNum}`,
        tsm: tsmVal,
        threshold: tsmThresh,
        isExtrapolated,
        anomaly: p.anomaly_score != null ? Number((p.anomaly_score * 100).toFixed(1)) : null,
        percentile: p.percentile_rank ?? null,
      };
    });
  }, [activePlanets, activeTab, includeObserved]);

  return {
    activeTab,
    setActiveTab,
    limit,
    setLimit,
    includeObserved,
    setIncludeObserved,
    toggleFavorite,
    isFavorite,
    activePlanets,
    loading,
    error,
    retry,
    podium,
    top10ChartData,
  };
};
