import { useState, useMemo } from 'react';
import { useAnalytics, useAnomalyPCA } from '../../../hooks/useAnalytics';
import { calculateHzPieData } from '../../../utils/hzDonut';

/** The statistics and PCA projection, the active tab and the chart data derived from them. */
export const useAnalyticsView = () => {
  const { stats, loading: statsLoading, error, refetch } = useAnalytics();
  const { data: pcaData, loading: pcaLoading } = useAnomalyPCA();
  const [activeTab, setActiveTab] = useState('overview');

  // Real priority score histogram calculated from dataset
  const priorityChartData = useMemo(() => {
    if (stats?.priority_histogram && Array.isArray(stats.priority_histogram)) {
      return stats.priority_histogram;
    }
    return [];
  }, [stats?.priority_histogram]);

  // Habitable zone status breakdown with uniform denominator and Insufficient data slice
  const hzDistribution = useMemo(() => {
    return calculateHzPieData(stats?.hz_distribution, stats?.total_planets);
  }, [stats?.hz_distribution, stats?.total_planets]);

  // Discovery methods breakdown
  const discoveryDistribution = useMemo(() => {
    if (!stats?.discovery_method_distribution) return [];
    return Object.entries(stats.discovery_method_distribution)
      .map(([method, count]) => ({ method, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [stats?.discovery_method_distribution]);

  // PCA visualization points
  const pcaChartPoints = useMemo(() => {
    if (!pcaData?.planets || !Array.isArray(pcaData.planets)) return [];
    return pcaData.planets.map((name, i) => ({
      name,
      x: pcaData.pca_x?.[i],
      y: pcaData.pca_y?.[i],
      anomaly: pcaData.anomaly_score?.[i] ?? null,
      heuristic:
        pcaData.target_priority_score?.[i] != null
          ? Number(pcaData.target_priority_score[i].toFixed(1))
          : null,
      hz: pcaData.hz_status?.[i] ?? 'Unknown',
    }));
  }, [pcaData]);

  return {
    stats,
    statsLoading,
    pcaLoading,
    error,
    refetch,
    activeTab,
    setActiveTab,
    priorityChartData,
    hzDistribution,
    discoveryDistribution,
    pcaChartPoints,
  };
};
