import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { productionMetrics } from '../pages/Home';

// Checks against the repository's real files instead of hand-written mocks.
const root = resolve(__dirname, '../../..');

// The pages and the feature components that were split out of them: what a page asks of the API may sit in either.
const sourcesUnder = (...dirs) =>
  dirs.flatMap((dir) =>
    readdirSync(dir).flatMap((name) => {
      const path = resolve(dir, name);
      if (statSync(path).isDirectory()) return sourcesUnder(path);
      return /\.jsx?$/.test(name) ? [readFileSync(path, 'utf-8')] : [];
    })
  );
const pageAndFeatureSources = () =>
  sourcesUnder(resolve(__dirname, '../pages'), resolve(__dirname, '../features'));

describe('contract with the backend', () => {
  it('reads the metrics of the served report', () => {
    const artifacts = resolve(root, 'backend/artifacts');
    const version = readFileSync(resolve(artifacts, 'active_version.txt'), 'utf-8').trim();
    const report = JSON.parse(
      readFileSync(resolve(artifacts, version, 'benchmark_report.json'), 'utf-8')
    );
    const metrics = productionMetrics(report);
    for (const [name, value] of Object.entries(metrics)) {
      expect(value, name).not.toBeNull();
    }
    expect(metrics.ap).toBeCloseTo(report.selected_production_model.mean_ap, 4);
    expect(productionMetrics({ ...report, leaderboard: [] }).ap).toBe(metrics.ap);
    expect(productionMetrics({})).toBeNull();
  });

  it('formats with the same Prettier version as the commit hook', () => {
    const hooks = readFileSync(resolve(root, '.pre-commit-config.yaml'), 'utf-8');
    const rev = hooks.match(/mirrors-prettier\s+rev: v([\d.]+)/)[1];
    const dependencies = JSON.parse(
      readFileSync(resolve(root, 'frontend/package.json'), 'utf-8')
    ).devDependencies;
    expect(dependencies.prettier).toBe(rev);
  });

  it('checks the formatting in CI, and no CI step hides a failure', () => {
    // A Windows checkout can have CRLF line endings; the patterns below expect LF.
    const ci = readFileSync(resolve(root, '.github/workflows/ci.yml'), 'utf-8').replace(
      /\r\n/g,
      '\n'
    );
    const job = ci.slice(ci.indexOf('  frontend-build:'), ci.indexOf('  docker-build:'));
    expect(job).toMatch(/- name: Check formatting[^\n]*\n\s+run: npm run format:check\n/);
    expect(job.indexOf('npm ci')).toBeLessThan(job.indexOf('format:check'));
    expect(ci).toContain('run: python ../scripts/reproduce_artifact.py');
    const workflows = resolve(root, '.github/workflows');
    for (const name of readdirSync(workflows)) {
      const text = readFileSync(resolve(workflows, name), 'utf-8');
      expect(text, name).not.toMatch(/continue-on-error: true|\|\| true/);
    }
    const runBlocks = [...ci.matchAll(/run: \|\n(?: {10,}[^\n]*\n)+/g)].map(([block]) => block);
    expect(runBlocks.length).toBeGreaterThan(0); // otherwise the pipefail check below checks nothing
    for (const block of runBlocks) {
      if (block.includes('| tee')) expect(block).toContain('set -o pipefail');
    }
    const { scripts } = JSON.parse(readFileSync(resolve(root, 'frontend/package.json'), 'utf-8'));
    expect(scripts['format:check']).toBe('prettier --check "src/**/*.{js,jsx,css}"');
  });

  it('reads only latency fields that the API sends', () => {
    const engine = readFileSync(resolve(root, 'backend/app/services/query_engine.py'), 'utf-8');
    const body = engine.slice(engine.indexOf('def benchmark_latency'));
    const sent = [...body.slice(0, body.indexOf('    def close')).matchAll(/"(\w+)":/g)].map(
      (m) => m[1]
    );
    const page = pageAndFeatureSources().join('\n');
    const read = [...page.matchAll(/latencyBench\.(\w+)/g)].map((m) => m[1]);
    expect(read).toContain('p50_ms');
    expect(read.filter((field) => !sent.includes(field))).toEqual([]);
  });

  it('never asks for more rows than the API allows', () => {
    // The API's own OpenAPI document (a snapshot generated from the app), not its source text.
    const spec = JSON.parse(
      readFileSync(resolve(root, 'backend/tests/fixtures/fixture_openapi_snapshot.json'), 'utf-8')
    );
    const limit = spec.paths['/api/v1/planets'].get.parameters.find((p) => p.name === 'limit');
    const max = limit.schema.maximum;
    expect(max).toBeGreaterThan(0);
    const asked = pageAndFeatureSources().flatMap((source) =>
      [...source.matchAll(/(?:limit: |MAX_ROWS = )(\d+)/g)].map((m) => Number(m[1]))
    );
    expect(asked.length).toBeGreaterThan(0);
    expect(Math.max(...asked)).toBeLessThanOrEqual(max);
  });
});
