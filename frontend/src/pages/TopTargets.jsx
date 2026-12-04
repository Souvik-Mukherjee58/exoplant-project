import React from 'react';
import SectionDivider from '../components/SectionDivider';
import { useTopTargetsView } from '../features/top-targets/hooks/useTopTargetsView';
import TopTargetsHeader from '../features/top-targets/TopTargetsHeader';
import ViewTabs from '../features/top-targets/ViewTabs';
import Podium from '../features/top-targets/Podium';
import TsmChart from '../features/top-targets/TsmChart';
import LeaderboardCards from '../features/top-targets/LeaderboardCards';
import LeaderboardTable from '../features/top-targets/LeaderboardTable';
import LoadError from '../features/top-targets/LoadError';
import LoadingBlock from '../features/top-targets/LoadingBlock';

const TopTargets = () => {
  const {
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
  } = useTopTargetsView();

  return (
    <div className="space-y-10">
      {/* Page Header */}
      <TopTargetsHeader activeTab={activeTab} limit={limit} setLimit={setLimit} />

      {/* View Switcher Tabs */}
      <ViewTabs
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        includeObserved={includeObserved}
        setIncludeObserved={setIncludeObserved}
      />

      {/* Explanatory Banner for Validation */}
      {activeTab === 'validation' && (
        <div className="glass-panel p-4 rounded-xl border border-purple-500/30 bg-purple-950/10 text-xs font-mono text-purple-200 flex items-start space-x-3">
          <span className="text-lg">🛡️</span>
          <div>
            <div className="font-bold text-white mb-0.5">How These Scores Are Computed</div>
            Each score shown here comes from a model that was fitted without any planet of the same
            host star (
            <code className="text-exosignal-cyan">StratifiedGroupKFold(n=5, group=hostname)</code>).
            The labels themselves are not human-verified, so these ranks are provisional.
          </div>
        </div>
      )}

      {/* Top 3 Podium Cards (hidden on phones: the first three leaderboard cards show the same planets) */}
      {!loading && podium.length >= 3 && (
        <Podium
          activeTab={activeTab}
          includeObserved={includeObserved}
          podium={podium}
          isFavorite={isFavorite}
          toggleFavorite={toggleFavorite}
        />
      )}

      {/* Comparative Bar Graph */}
      {!loading && top10ChartData.length > 0 && <TsmChart top10ChartData={top10ChartData} />}

      {/* Leaderboard Table */}
      <div className="space-y-4">
        <SectionDivider
          number="03"
          title={
            activeTab === 'validation'
              ? 'Labelled JWST Targets'
              : 'Atmospheric Spectroscopy Leaderboard'
          }
          subtitle={
            activeTab === 'validation'
              ? 'Out-of-fold ranks and TSM of planets labelled as JWST targets'
              : 'Planets not labelled as JWST targets, by model rank, with percentile and Kempton cutoff'
          }
          badge={`${activePlanets?.length || 0} TARGETS LOADED`}
          accent={activeTab === 'validation' ? 'purple' : 'cyan'}
        />

        <div className="divided-compartment overflow-hidden">
          <div className="compartment-header text-xs font-mono flex items-center justify-between">
            <span className="text-exosignal-text-secondary font-bold">
              {activeTab === 'validation'
                ? `Labelled planets (${activePlanets?.length || 0})`
                : `Planets not labelled as JWST targets (${activePlanets?.length || 0})`}
            </span>
            <span className={activeTab === 'validation' ? 'text-purple-400' : 'text-emerald-400'}>
              {activeTab === 'validation' ? '● Out-of-fold scores' : '● Labelled planets left out'}
            </span>
          </div>

          {/* The failure and the loading indicator sit outside the table so that phones, which hide it, see them too */}
          {error ? (
            <LoadError error={error} onRetry={retry} />
          ) : loading ? (
            <LoadingBlock />
          ) : (
            <>
              {/* Cards on small screens: the 11-column table does not fit a phone */}
              <LeaderboardCards
                activePlanets={activePlanets}
                activeTab={activeTab}
                includeObserved={includeObserved}
                isFavorite={isFavorite}
                toggleFavorite={toggleFavorite}
              />

              <LeaderboardTable
                activePlanets={activePlanets}
                activeTab={activeTab}
                includeObserved={includeObserved}
                isFavorite={isFavorite}
                toggleFavorite={toggleFavorite}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TopTargets;
