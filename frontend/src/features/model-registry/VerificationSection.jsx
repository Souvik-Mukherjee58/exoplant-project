import React from 'react';
import SectionDivider from '../../components/SectionDivider';
import { ms } from './format';

/** Section 03: checksum audit and latency benchmark. */
const VerificationSection = ({
  validationResult,
  validating,
  handleValidateIntegrity,
  registryData,
  latencyBench,
  benchmarkUnavailable,
  benchmarking,
  handleRunLatencyBenchmark,
}) => (
  <div className="space-y-6">
    <SectionDivider
      number="03"
      title="Integrity Verification & Benchmarks"
      subtitle="Comparison of file checksums with the registry, and timing of database queries"
      badge="DIAGNOSTICS"
      accent="emerald"
    />

    <div className="grid grid-cols-1 gap-6">
      {/* Validation Result Box */}
      <div className="divided-compartment">
        <div className="compartment-header">
          <div className="flex items-center space-x-2">
            <span className="text-xl">🔒</span>
            <h3 className="text-base font-bold text-white font-display">
              SHA-256 Checksum Integrity Audit
            </h3>
          </div>
          {validationResult && (
            <span
              className={`px-3 py-1 rounded-full text-xs font-mono font-bold ${
                validationResult.valid
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                  : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
              }`}
            >
              {validationResult.valid ? 'CHECKSUMS MATCH' : 'CHECKSUM MISMATCH OR MISSING'}
            </span>
          )}
        </div>

        <div className="p-6">
          {validationResult ? (
            <div className="space-y-4">
              <p className="text-xs font-mono text-exosignal-text-secondary">
                Active Model Version:{' '}
                <span className="text-white font-bold">{validationResult.version}</span> • file
                checksums compared with those in the registry entry
              </p>

              {validationResult.checks && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(validationResult.checks).map(([key, check]) => (
                    <div
                      key={key}
                      className="bg-space-inset rounded-xl p-4 border border-exosignal-cyan/20 text-xs font-mono space-y-1.5"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-exosignal-cyan uppercase font-bold">
                          {key} Artifact
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            check.status === 'OK'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-rose-500/20 text-rose-400'
                          }`}
                        >
                          {check.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-exosignal-text-muted truncate">
                        Hash: {check.expected_sha256}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 space-y-3">
              <div className="text-3xl">🛡️</div>
              <p className="text-sm text-exosignal-text-secondary">
                No verification report generated in this session yet.
              </p>
              <button
                onClick={() => handleValidateIntegrity(registryData?.active_version || 'active')}
                disabled={validating}
                className="btn-primary-glow text-xs"
              >
                {validating ? 'Verifying Hashes...' : 'Run SHA256 Verification Now'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Latency Benchmark Result */}
      <div className="divided-compartment">
        <div className="compartment-header">
          <div className="flex items-center space-x-2">
            <span className="text-xl">⚡</span>
            <h3 className="text-base font-bold text-white font-display">DuckDB Query Timing</h3>
          </div>
          {latencyBench && (
            <span className="text-xs font-mono text-emerald-400 font-bold bg-space-inset px-3 py-1 rounded-full border border-emerald-500/30">
              {latencyBench.engine}
            </span>
          )}
        </div>

        <div className="p-6">
          {latencyBench ? (
            <div className="space-y-4">
              <p className="text-xs font-mono text-exosignal-text-secondary">
                {latencyBench.iterations} database queries, one after another, inside the API
                process. Not a measurement of HTTP requests or of concurrent users.
              </p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono text-center">
                <div className="bg-space-inset p-4 rounded-xl border border-exosignal-cyan/20">
                  <span className="text-xs text-exosignal-text-muted">P50 Median Latency</span>
                  <div className="text-2xl font-bold text-emerald-400 mt-1">
                    {ms(latencyBench.p50_ms)}
                  </div>
                </div>
                <div className="bg-space-inset p-4 rounded-xl border border-exosignal-cyan/20">
                  <span className="text-xs text-exosignal-text-muted">P95 Latency</span>
                  <div className="text-2xl font-bold text-exosignal-cyan mt-1">
                    {ms(latencyBench.p95_ms)}
                  </div>
                </div>
                <div className="bg-space-inset p-4 rounded-xl border border-exosignal-cyan/20">
                  <span className="text-xs text-exosignal-text-muted">P99 Latency</span>
                  <div className="text-2xl font-bold text-exosignal-purple-light mt-1">
                    {ms(latencyBench.p99_ms)}
                  </div>
                </div>
                <div className="bg-space-inset p-4 rounded-xl border border-exosignal-cyan/20">
                  <span className="text-xs text-exosignal-text-muted">Mean Latency</span>
                  <div className="text-2xl font-bold text-white mt-1">
                    {ms(latencyBench.mean_ms)}
                  </div>
                </div>
              </div>
            </div>
          ) : benchmarkUnavailable ? (
            <div className="text-center py-8 space-y-3">
              <div className="text-3xl">⏱️</div>
              <p className="text-sm text-exosignal-text-secondary">
                The latency benchmark is not available on this deployment.
              </p>
            </div>
          ) : (
            <div className="text-center py-8 space-y-3">
              <div className="text-3xl">⏱️</div>
              <p className="text-sm text-exosignal-text-secondary">
                Columnar query benchmark ready to execute against in-memory database.
              </p>
              <button
                onClick={handleRunLatencyBenchmark}
                disabled={benchmarking}
                className="btn-secondary-glass text-xs"
              >
                {benchmarking ? 'Running Benchmarks...' : 'Run 25x Iteration Latency Benchmark'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  </div>
);

export default VerificationSection;
