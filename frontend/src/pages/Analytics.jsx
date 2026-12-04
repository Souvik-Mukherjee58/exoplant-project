import React from 'react';
import SegmentedTabs from '../components/SegmentedTabs';
import { useAnalyticsView } from '../features/analytics/hooks/useAnalyticsView';
import AnalyticsHeader from '../features/analytics/AnalyticsHeader';
import OverviewStats from '../features/analytics/OverviewStats';
import ScoreHistogram from '../features/analytics/ScoreHistogram';
import HabitabilitySection from '../features/analytics/HabitabilitySection';
import PcaSection from '../features/analytics/PcaSection';

const Analytics = () => {
  const {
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
  } = useAnalyticsView();

  if (statsLoading || pcaLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4 font-mono">
        <div className="w-12 h-12 rounded-full border-4 border-exosignal-cyan/20 border-t-exosignal-cyan animate-spin"></div>
        <p className="text-xs text-exosignal-text-muted">
          Computing population distributions & PCA projections...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-panel p-8 text-center text-rose-400 font-mono text-xs space-y-3">
        <p>Failed to load analytics: {error}</p>
        <button onClick={() => refetch()} className="btn-secondary-glass text-xs">
          Retry Analysis
        </button>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="glass-panel p-8 text-center text-exosignal-text-muted font-mono text-xs">
        No target analytics data available.
      </div>
    );
  }

  const scoreStats = stats.score_distribution || {};

  const analyticsTabs = [
    {
      id: 'overview',
      label: 'Population Overview',
      icon: '📊',
      badge: stats.total_planets?.toLocaleString(),
    },
    { id: 'distributions', label: 'Score Histograms', icon: '📈' },
    {
      id: 'habitability',
      label: 'Habitability & Methods',
      icon: '🌱',
      badge: `${hzDistribution.length} Classes`,
    },
    {
      id: 'anomalies',
      label: 'PCA Outlier Clustering',
      icon: '🌌',
      badge: pcaChartPoints.length > 0 ? `${pcaChartPoints.length} Points` : undefined,
    },
    { id: 'all', label: 'Full Analytics View', icon: '📑' },
  ];

  const showAll = activeTab === 'all';

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <AnalyticsHeader />

      {/* Modular Tab Division Control */}
      <div>
        <SegmentedTabs tabs={analyticsTabs} activeTab={activeTab} onChange={setActiveTab} />
      </div>

      {/* SECTION 1: Summary Statistics Compartment */}
      {(showAll || activeTab === 'overview') && (
        <OverviewStats stats={stats} scoreStats={scoreStats} />
      )}

      {/* SECTION 2: Priority Score Histogram Compartment */}
      {(showAll || activeTab === 'overview' || activeTab === 'distributions') && (
        <ScoreHistogram priorityChartData={priorityChartData} />
      )}

      {/* SECTION 3: Habitability & Detection Techniques */}
      {(showAll || activeTab === 'habitability') && (
        <HabitabilitySection
          hzDistribution={hzDistribution}
          discoveryDistribution={discoveryDistribution}
        />
      )}

      {/* SECTION 4: PCA Anomaly Feature Space */}
      {(showAll || activeTab === 'anomalies') && pcaChartPoints.length > 0 && (
        <PcaSection pcaChartPoints={pcaChartPoints} />
      )}
    </div>
  );
};

export default Analytics;
