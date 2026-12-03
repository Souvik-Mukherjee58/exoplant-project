import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, it, expect, vi } from 'vitest';
import ModelRegistry from '../pages/ModelRegistry';

// The API serves the latency benchmark only when the deployment turns it on; otherwise it answers 404.
const artifacts = resolve(__dirname, '../../../backend/artifacts');
const version = readFileSync(resolve(artifacts, 'active_version.txt'), 'utf-8').trim();
const { environment: _hidden, ...entry } = JSON.parse(
  readFileSync(resolve(artifacts, version, 'registry_entry.json'), 'utf-8')
);

let benchmarkError = null;
vi.mock('../services/api', () => ({
  registryApi: {
    getVersions: async () => ({
      active_version: version,
      total_versions: 1,
      versions: [{ version, status: 'registered', registered_at: entry.registered_at }],
    }),
    getActive: async () => ({ ...entry, served_model_features: 21 }),
    validate: async () => ({ valid: true, version: 'v', checks: {} }),
    compare: async () => ({ metric_comparison: {} }),
  },
  systemApi: {
    getLatencyBenchmark: async () => {
      throw benchmarkError;
    },
  },
  explainabilityApi: {},
}));

const httpError = (status) => Object.assign(new Error(`HTTP ${status}`), { response: { status } });

const renderRegistry = async () => {
  render(<ModelRegistry />);
  await screen.findByText('Active Model Deployment');
  fireEvent.click(screen.getByRole('button', { name: /Full Governance View/ }));
};

afterEach(cleanup);

describe('latency benchmark that the deployment has not enabled', () => {
  it('says so in the latency panel and offers no benchmark button', async () => {
    benchmarkError = httpError(404);
    await renderRegistry();

    fireEvent.click(screen.getByRole('button', { name: /Bench Latency/ }));
    const message = await screen.findByText(/not available on this deployment/i);

    const panel = screen.getByText('DuckDB Query Timing').closest('.divided-compartment');
    expect(panel).toContainElement(message);
    expect(screen.queryByRole('button', { name: /Bench Latency/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /Run 25x/ })).toBeNull();
  });

  it('keeps the rest of the registry page working', async () => {
    benchmarkError = httpError(404);
    await renderRegistry();
    fireEvent.click(screen.getByRole('button', { name: /Bench Latency/ }));
    await screen.findByText(/not available on this deployment/i);

    fireEvent.click(screen.getByRole('button', { name: /Verify SHA256 Hashes/ }));
    await screen.findByText(/file checksums compared/);
    expect(screen.getByText('Model Registry & Governance')).toBeInTheDocument();
  });

  it('keeps the benchmark buttons after any other failure, so it can be retried', async () => {
    benchmarkError = httpError(500);
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await renderRegistry();

    fireEvent.click(screen.getByRole('button', { name: /Bench Latency/ }));
    await vi.waitFor(() =>
      expect(screen.getByRole('button', { name: /Bench Latency/ })).not.toBeDisabled()
    );
    expect(screen.queryByText(/not available on this deployment/i)).toBeNull();
    expect(screen.getByRole('button', { name: /Run 25x/ })).toBeInTheDocument();
  });
});
