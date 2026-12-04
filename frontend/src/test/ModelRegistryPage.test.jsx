import React from 'react';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ModelRegistry from '../pages/ModelRegistry';
import {
  LATENCY,
  REGISTRY_ACTIVE,
  REGISTRY_COMPARISON,
  REGISTRY_VALIDATION,
  REGISTRY_VERSIONS,
} from './fixture_pages';
import { pending, renderPage } from './pageTestKit';

// Characterization of the ModelRegistry page. All data is SYNTHETIC (see fixture_pages.js): no registry entry here
// belongs to a real build.

const { registryApi, systemApi } = vi.hoisted(() => ({
  registryApi: {
    getVersions: vi.fn(),
    getActive: vi.fn(),
    validate: vi.fn(),
    compare: vi.fn(),
  },
  systemApi: { getLatencyBenchmark: vi.fn() },
}));
vi.mock('../services/api', () => ({ registryApi, systemApi }));

const httpError = (status) => Object.assign(new Error(`HTTP ${status}`), { response: { status } });
const tab = (name) => fireEvent.click(screen.getByRole('button', { name }));

const openRegistry = async () => {
  renderPage(<ModelRegistry />);
  await screen.findByRole('heading', { level: 1, name: 'Model Registry & Governance' });
};

beforeEach(() => {
  Object.values(registryApi).forEach((fn) => fn.mockReset());
  systemApi.getLatencyBenchmark.mockReset();
  registryApi.getVersions.mockResolvedValue(REGISTRY_VERSIONS);
  registryApi.getActive.mockResolvedValue(REGISTRY_ACTIVE);
  registryApi.validate.mockResolvedValue(REGISTRY_VALIDATION);
  registryApi.compare.mockResolvedValue(REGISTRY_COMPARISON);
  systemApi.getLatencyBenchmark.mockResolvedValue(LATENCY);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('ModelRegistry: loaded state', () => {
  it('shows the heading and the active deployment with its recorded metrics', async () => {
    await openRegistry();
    expect(
      screen.getByRole('heading', { name: 'Active Model Deployment Lineage' })
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'syn-v2' })).toBeInTheDocument();
    expect(screen.getByText('2030-01-02 03:04:05 UTC')).toBeInTheDocument();
    expect(screen.getByText('0.5000')).toBeInTheDocument();
    expect(screen.getByText('0.2500')).toBeInTheDocument();
    expect(screen.getByText('0.1250')).toBeInTheDocument();
    expect(
      screen.getAllByText('Mean of 25 host-grouped CV folds; labels not human-verified')
    ).toHaveLength(3);
    expect(screen.getByText('Synthetic Algorithm')).toBeInTheDocument();
    expect(
      screen.getByText(
        'The registry entry says 5: it counted only the list of most important inputs.'
      )
    ).toBeInTheDocument();
  });

  it('says so when a metric was not recorded', async () => {
    registryApi.getActive.mockResolvedValue({ ...REGISTRY_ACTIVE, evaluation: {} });
    await openRegistry();
    expect(screen.getAllByText('Not recorded').length).toBeGreaterThanOrEqual(3);
    expect(screen.getAllByText('Not in the registry entry of this build')).toHaveLength(3);
  });

  it('shows the tabs with their badges', async () => {
    await openRegistry();
    expect(screen.getByRole('button', { name: /Active Deployment\s*syn-v2/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Lineage Catalog\s*2/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Integrity & Benchmarks/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /A\/B Comparator/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Full Governance View/ })).toBeInTheDocument();
  });

  it('shows every section in the full governance view', async () => {
    await openRegistry();
    tab(/Full Governance View/);
    [
      'Active Model Deployment Lineage',
      'Artifact Provenance Catalog',
      'Integrity Verification & Benchmarks',
      'A/B Model Version Comparator',
    ].forEach((name) => expect(screen.getByRole('heading', { name })).toBeInTheDocument());
  });
});

describe('ModelRegistry: loading and failed loads', () => {
  it('shows a loading message', () => {
    registryApi.getVersions.mockReturnValue(pending());
    renderPage(<ModelRegistry />);
    expect(screen.getByText('Loading Model Registry & Lineage Data...')).toBeInTheDocument();
  });

  it('shows an error with a Retry Registry button when the version list cannot be read', async () => {
    registryApi.getVersions.mockRejectedValue(httpError(500));
    registryApi.getActive.mockRejectedValue(httpError(500));
    renderPage(<ModelRegistry />);
    expect(await screen.findByText('Failed to load model registry')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry Registry' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 1 })).toBeNull();
  });

  it('shows the error when only the version list fails', async () => {
    registryApi.getVersions.mockRejectedValue(httpError(500));
    renderPage(<ModelRegistry />);
    expect(await screen.findByText('Failed to load model registry')).toBeInTheDocument();
  });

  it('loads the registry again, both requests, when Retry Registry is clicked', async () => {
    registryApi.getVersions
      .mockRejectedValueOnce(httpError(500))
      .mockResolvedValue(REGISTRY_VERSIONS);
    registryApi.getActive.mockRejectedValueOnce(httpError(500)).mockResolvedValue(REGISTRY_ACTIVE);
    renderPage(<ModelRegistry />);
    fireEvent.click(await screen.findByRole('button', { name: 'Retry Registry' }));
    expect(await screen.findByRole('heading', { name: 'syn-v2' })).toBeInTheDocument();
    expect(screen.queryByText('Failed to load model registry')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Retry Registry' })).toBeNull();
    expect(registryApi.getVersions).toHaveBeenCalledTimes(2);
    expect(registryApi.getActive).toHaveBeenCalledTimes(2);
  });

  it('lists the builds and says the active version is unavailable when only that request fails', async () => {
    registryApi.getActive.mockRejectedValue(httpError(500));
    await openRegistry();
    expect(screen.getByText('Active version unavailable.')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'syn-v2' })).toBeNull();
    tab(/Lineage Catalog/);
    expect(screen.getByText('2 Registered Builds')).toBeInTheDocument();
  });

  it('does not say the active version is unavailable when it loads', async () => {
    await openRegistry();
    expect(screen.queryByText('Active version unavailable.')).toBeNull();
  });
});

describe('ModelRegistry: catalog', () => {
  it('lists the registered builds with their metrics and status', async () => {
    await openRegistry();
    tab(/Lineage Catalog/);
    expect(screen.getByText('2 Registered Builds')).toBeInTheDocument();
    const rows = within(screen.getByRole('table')).getAllByRole('row');
    expect(rows).toHaveLength(3);
    expect(within(rows[1]).getByText('syn-v2')).toBeInTheDocument();
    expect(within(rows[1]).getByText('ACTIVE')).toBeInTheDocument();
    expect(within(rows[1]).getByText('0.5000')).toBeInTheDocument();
    expect(within(rows[1]).getByText('2030-01-02')).toBeInTheDocument();
    expect(within(rows[2]).getByText('ARCHIVED')).toBeInTheDocument();
    expect(within(rows[2]).getByText('—')).toBeInTheDocument(); // NDCG@10 not recorded for this build
  });

  it('verifies the hashes of the chosen build', async () => {
    await openRegistry();
    tab(/Lineage Catalog/);
    fireEvent.click(
      within(screen.getByRole('table')).getAllByRole('button', { name: 'Verify Hashes' })[1]
    );
    expect(await screen.findByText('CHECKSUMS MATCH')).toBeInTheDocument();
    expect(registryApi.validate).toHaveBeenCalledWith('syn-v1');
  });
});

describe('ModelRegistry: integrity and benchmarks', () => {
  it('offers a verification before one was made', async () => {
    await openRegistry();
    tab(/Integrity & Benchmarks/);
    expect(
      screen.getByText('No verification report generated in this session yet.')
    ).toBeInTheDocument();
    expect(screen.getByText(/Columnar query benchmark ready to execute/)).toBeInTheDocument();
  });

  it('shows the checksum report after the header button is pressed', async () => {
    await openRegistry();
    fireEvent.click(screen.getByRole('button', { name: /Verify SHA256 Hashes/ }));
    expect(await screen.findByText('CHECKSUMS MATCH')).toBeInTheDocument();
    expect(screen.getByText('model Artifact')).toBeInTheDocument();
    expect(screen.getByText('OK')).toBeInTheDocument();
    expect(screen.getByText('Hash: abc123')).toBeInTheDocument();
    expect(registryApi.validate).toHaveBeenCalledWith('syn-v2');
    expect(
      screen.getByRole('button', { name: /Integrity & Benchmarks\s*Match/ })
    ).toBeInTheDocument();
  });

  it('shows a mismatch when the verification fails', async () => {
    registryApi.validate.mockRejectedValue(new Error('boom'));
    await openRegistry();
    tab(/Integrity & Benchmarks/);
    fireEvent.click(screen.getByRole('button', { name: 'Run SHA256 Verification Now' }));
    expect(await screen.findByText('CHECKSUM MISMATCH OR MISSING')).toBeInTheDocument();
  });

  it('runs the latency benchmark and shows its timings', async () => {
    await openRegistry();
    fireEvent.click(screen.getByRole('button', { name: /Bench Latency/ }));
    expect(await screen.findByText('Synthetic Engine')).toBeInTheDocument();
    expect(systemApi.getLatencyBenchmark).toHaveBeenCalledWith(25);
    expect(screen.getByText('1.5 ms')).toBeInTheDocument();
    expect(screen.getByText('P95 Latency')).toBeInTheDocument();
    expect(screen.getByText(/25 database queries, one after another/)).toBeInTheDocument();
  });

  it('says the benchmark is not available on a 404 and removes its buttons', async () => {
    systemApi.getLatencyBenchmark.mockRejectedValue(httpError(404));
    await openRegistry();
    fireEvent.click(screen.getByRole('button', { name: /Bench Latency/ }));
    expect(
      await screen.findByText('The latency benchmark is not available on this deployment.')
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Bench Latency/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /Run 25x/ })).toBeNull();
  });

  it('keeps the benchmark buttons after another failure so that it can be retried', async () => {
    systemApi.getLatencyBenchmark.mockRejectedValue(httpError(500));
    await openRegistry();
    fireEvent.click(screen.getByRole('button', { name: /Bench Latency/ }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /Bench Latency/ })).toBeEnabled()
    );
    expect(screen.queryByText(/not available on this deployment/)).toBeNull();
  });
});

describe('ModelRegistry: A/B comparator', () => {
  const openComparator = async () => {
    await openRegistry();
    tab(/A\/B Comparator/);
  };

  it('offers the registered builds as candidate and baseline', async () => {
    await openComparator();
    const [candidate, baseline] = screen.getAllByRole('combobox');
    expect(candidate).toHaveValue('syn-v2');
    expect(baseline).toHaveValue('syn-v1');
    expect(
      within(candidate).getByRole('option', { name: 'Candidate: syn-v1' })
    ).toBeInTheDocument();
    expect(within(baseline).getByRole('option', { name: 'Baseline: syn-v2' })).toBeInTheDocument();
    expect(
      screen.getByText(/to execute delta analysis between the selected models/)
    ).toBeInTheDocument();
  });

  it('compares the two builds and shows each metric with its winner', async () => {
    await openComparator();
    fireEvent.click(screen.getByRole('button', { name: 'Compare Versions' }));
    expect(await screen.findByText('Higher: syn-v2 (+0.1000)')).toBeInTheDocument();
    expect(registryApi.compare).toHaveBeenCalledWith('syn-v2', 'syn-v1');
    expect(screen.getByText('ndcg_at_10')).toBeInTheDocument();
    expect(screen.getByText('syn-v2: 0.5000')).toBeInTheDocument();
    expect(screen.getByText('syn-v1: 0.4000')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /A\/B Comparator\s*Evaluated/ })).toBeInTheDocument();
  });

  it('compares the builds that were chosen', async () => {
    await openComparator();
    const [candidate] = screen.getAllByRole('combobox');
    fireEvent.change(candidate, { target: { value: 'syn-v1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Compare Versions' }));
    await waitFor(() => expect(registryApi.compare).toHaveBeenCalledWith('syn-v1', 'syn-v1'));
  });

  it('says there is nothing to compare when no metric is shared', async () => {
    registryApi.compare.mockResolvedValue({ metric_comparison: {} });
    await openComparator();
    fireEvent.click(screen.getByRole('button', { name: 'Compare Versions' }));
    expect(
      await screen.findByText(
        'No metric is recorded for both builds, so there is nothing to compare.'
      )
    ).toBeInTheDocument();
  });

  it('shows the failure of a comparison', async () => {
    registryApi.compare.mockRejectedValue(new Error('boom'));
    await openComparator();
    fireEvent.click(screen.getByRole('button', { name: 'Compare Versions' }));
    expect(await screen.findByText('Comparison failed: boom')).toBeInTheDocument();
  });
});
