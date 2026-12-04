import { useState, useEffect } from 'react';
import { registryApi, systemApi } from '../../../services/api';

/** Registry data, the verification, comparison and latency-benchmark actions, and the active tab. */
export const useModelRegistry = () => {
  const [registryData, setRegistryData] = useState(null);
  const [activeVersionData, setActiveVersionData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  // Only the active-version request failed: the version list is still shown, with a note.
  const [activeUnavailable, setActiveUnavailable] = useState(false);
  const [validationResult, setValidationResult] = useState(null);
  const [validating, setValidating] = useState(false);
  const [comparison, setComparison] = useState(null);
  const [comparing, setComparing] = useState(false);
  const [versionA, setVersionA] = useState('');
  const [versionB, setVersionB] = useState('');
  const [latencyBench, setLatencyBench] = useState(null);
  const [benchmarking, setBenchmarking] = useState(false);
  // The API only serves the benchmark when the deployment enables it; a 404 means it never will here.
  const [benchmarkUnavailable, setBenchmarkUnavailable] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchRegistryData();
  }, []);

  const fetchRegistryData = async () => {
    setLoading(true);
    setLoadFailed(false);
    setActiveUnavailable(false);
    try {
      const [versionsRes, activeRes] = await Promise.all([
        registryApi.getVersions().catch(() => null),
        registryApi.getActive().catch(() => null),
      ]);
      // The version list is the page's main content: without it the page shows an error with a Retry.
      setLoadFailed(!versionsRes);
      setActiveUnavailable(Boolean(versionsRes) && !activeRes);
      if (versionsRes) {
        setRegistryData(versionsRes);
        if (versionsRes.versions && versionsRes.versions.length >= 2) {
          setVersionA(versionsRes.versions[0].version);
          setVersionB(versionsRes.versions[1].version);
        } else if (versionsRes.versions && versionsRes.versions.length === 1) {
          setVersionA(versionsRes.versions[0].version);
          setVersionB(versionsRes.versions[0].version);
        }
      }
      if (activeRes) {
        setActiveVersionData(activeRes);
      }
    } catch (err) {
      console.error('Error fetching model registry:', err);
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const handleValidateIntegrity = async (version) => {
    setValidating(true);
    setValidationResult(null);
    try {
      const res = await registryApi.validate(version);
      setValidationResult(res);
      setActiveTab('verification');
    } catch (err) {
      setValidationResult({ valid: false, error: err.message || 'Validation request failed' });
    } finally {
      setValidating(false);
    }
  };

  const handleCompare = async () => {
    if (!versionA || !versionB) return;
    setComparing(true);
    try {
      const res = await registryApi.compare(versionA, versionB);
      setComparison(res);
    } catch (err) {
      setActionMessage({ type: 'error', text: `Comparison failed: ${err.message}` });
    } finally {
      setComparing(false);
    }
  };

  const handleRunLatencyBenchmark = async () => {
    setBenchmarking(true);
    try {
      const res = await systemApi.getLatencyBenchmark(25);
      setLatencyBench(res);
      setActiveTab('verification');
    } catch (err) {
      if (err?.response?.status === 404) {
        setBenchmarkUnavailable(true);
        setActiveTab('verification'); // where the message is shown, as for a result
      } else {
        console.error('Benchmark failed:', err);
      }
    } finally {
      setBenchmarking(false);
    }
  };

  return {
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
  };
};
