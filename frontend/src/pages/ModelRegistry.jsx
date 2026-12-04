import React from 'react';
import SegmentedTabs from '../components/SegmentedTabs';
import { useModelRegistry } from '../features/model-registry/hooks/useModelRegistry';
import RegistryHeader from '../features/model-registry/RegistryHeader';
import ActiveDeployment from '../features/model-registry/ActiveDeployment';
import VersionCatalog from '../features/model-registry/VersionCatalog';
import VerificationSection from '../features/model-registry/VerificationSection';
import VersionComparator from '../features/model-registry/VersionComparator';

const ModelRegistry = () => {
  const {
    registryData,
    activeVersionData,
    loading,
    loadFailed,
    activeUnavailable,
    fetchRegistryData,
    validationResult,
    validating,
    comparison,
    comparing,
    versionA,
    setVersionA,
    versionB,
    setVersionB,
    latencyBench,
    benchmarking,
    benchmarkUnavailable,
    actionMessage,
    activeTab,
    setActiveTab,
    handleValidateIntegrity,
    handleCompare,
    handleRunLatencyBenchmark,
  } = useModelRegistry();

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-exosignal-cyan/20 border-t-exosignal-cyan animate-spin"></div>
        <p className="font-mono text-sm text-exosignal-text-muted">
          Loading Model Registry & Lineage Data...
        </p>
      </div>
    );
  }

  if (loadFailed) {
    return (
      <div className="glass-panel p-8 text-center text-rose-400 font-mono text-xs space-y-3">
        <p>Failed to load model registry</p>
        <button onClick={() => fetchRegistryData()} className="btn-secondary-glass text-xs">
          Retry Registry
        </button>
      </div>
    );
  }

  const registryTabs = [
    {
      id: 'overview',
      label: 'Active Deployment',
      icon: '🚀',
      badge: activeVersionData?.version || 'Active',
    },
    {
      id: 'catalog',
      label: 'Lineage Catalog',
      icon: '📦',
      badge: registryData?.total_versions || '0',
    },
    {
      id: 'verification',
      label: 'Integrity & Benchmarks',
      icon: '⚡',
      badge: validationResult ? (validationResult.valid ? 'Match' : 'Alert') : undefined,
    },
    {
      id: 'ab-compare',
      label: 'A/B Comparator',
      icon: '⚖️',
      badge: comparison ? 'Evaluated' : undefined,
    },
    { id: 'all', label: 'Full Governance View', icon: '📑' },
  ];

  const showAll = activeTab === 'all';

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <RegistryHeader
        registryData={registryData}
        validating={validating}
        handleValidateIntegrity={handleValidateIntegrity}
        benchmarkUnavailable={benchmarkUnavailable}
        benchmarking={benchmarking}
        handleRunLatencyBenchmark={handleRunLatencyBenchmark}
      />

      {/* Modular Tab Division Control */}
      <div className="pt-1">
        <SegmentedTabs tabs={registryTabs} activeTab={activeTab} onChange={setActiveTab} />
      </div>

      {/* SECTION 1: Active Model Deployment */}
      {(showAll || activeTab === 'overview') && (
        <ActiveDeployment
          activeVersionData={activeVersionData}
          activeUnavailable={activeUnavailable}
        />
      )}

      {/* SECTION 2: Registered Versions Table */}
      {(showAll || activeTab === 'catalog') && (
        <VersionCatalog
          registryData={registryData}
          handleValidateIntegrity={handleValidateIntegrity}
        />
      )}

      {/* SECTION 3: Integrity Verification & Benchmark Telemetry */}
      {(showAll || activeTab === 'verification') && (
        <VerificationSection
          validationResult={validationResult}
          validating={validating}
          handleValidateIntegrity={handleValidateIntegrity}
          registryData={registryData}
          latencyBench={latencyBench}
          benchmarkUnavailable={benchmarkUnavailable}
          benchmarking={benchmarking}
          handleRunLatencyBenchmark={handleRunLatencyBenchmark}
        />
      )}

      {/* SECTION 4: Model Version Comparison HUD */}
      {(showAll || activeTab === 'ab-compare') && (
        <VersionComparator
          registryData={registryData}
          versionA={versionA}
          setVersionA={setVersionA}
          versionB={versionB}
          setVersionB={setVersionB}
          handleCompare={handleCompare}
          comparing={comparing}
          actionMessage={actionMessage}
          comparison={comparison}
        />
      )}
    </div>
  );
};

export default ModelRegistry;
