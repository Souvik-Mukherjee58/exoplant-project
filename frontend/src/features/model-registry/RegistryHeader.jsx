import React from 'react';

/** Title and the verify / benchmark buttons. */
const RegistryHeader = ({
  registryData,
  validating,
  handleValidateIntegrity,
  benchmarkUnavailable,
  benchmarking,
  handleRunLatencyBenchmark,
}) => (
  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-exosignal-cyan/20 pb-6">
    <div>
      <div className="flex items-center space-x-3 mb-2">
        <span className="text-2xl">🛡️</span>
        <h1 className="text-3xl font-black text-white font-display">Model Registry & Governance</h1>
      </div>
      <p className="text-sm text-exosignal-text-secondary max-w-3xl">
        Registered model builds with the SHA-256 checksums of their files. Metrics are those that a
        build recorded; they rest on labels that are not human-verified.
      </p>
    </div>
    <div className="flex items-center space-x-3">
      <button
        onClick={() => handleValidateIntegrity(registryData?.active_version || 'active')}
        disabled={validating}
        className="btn-primary-glow text-xs"
      >
        {validating ? 'Verifying Hashes...' : '🔒 Verify SHA256 Hashes'}
      </button>
      {!benchmarkUnavailable && (
        <button
          onClick={handleRunLatencyBenchmark}
          disabled={benchmarking}
          className="btn-secondary-glass text-xs"
        >
          {benchmarking ? 'Benchmarking...' : '⚡ Bench Latency'}
        </button>
      )}
    </div>
  </div>
);

export default RegistryHeader;
