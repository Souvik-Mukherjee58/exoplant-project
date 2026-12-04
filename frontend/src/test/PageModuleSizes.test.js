import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Pages and their feature components stay small: the six big pages were 500-800 lines each before they were split.
const SRC = resolve(__dirname, '..');
const ROOTS = ['pages', 'features'];
const MAX_LINES = 250;

// TEMPORARY: the pages that have not been split yet (the six big pages, then Compare and Methodology). This list must be empty when the page split is done; each
// split removes its page from it. A page left here is allowed to exceed the limit, nothing else is.
const TEMPORARY_EXCEPTIONS = [
  'pages/Explorer.jsx',
  'pages/TopTargets.jsx',
  'pages/ModelRegistry.jsx',
  'pages/PlanetDetail.jsx',
  'pages/Home.jsx',
  'pages/Analytics.jsx',
  'pages/Compare.jsx',
  'pages/Methodology.jsx',
];

const sourceFiles = (dir) => {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(jsx?|mjs)$/.test(name) ? [path] : [];
  });
};
const files = ROOTS.flatMap((root) => sourceFiles(join(SRC, root))).map((path) => ({
  path,
  name: relative(SRC, path).split('\\').join('/'),
}));

describe('page and feature file sizes', () => {
  it('finds the pages', () => {
    expect(files.map((f) => f.name)).toContain('pages/About.jsx');
  });

  it.each(files)('$name stays within the line limit', ({ path, name }) => {
    if (TEMPORARY_EXCEPTIONS.includes(name)) return;
    const lines = readFileSync(path, 'utf-8').split('\n').length;
    expect(lines, `${name} has ${lines} lines (limit ${MAX_LINES})`).toBeLessThanOrEqual(MAX_LINES);
  });

  it('lists only pages that exist and still need splitting', () => {
    TEMPORARY_EXCEPTIONS.forEach((name) => {
      const file = files.find((f) => f.name === name);
      expect(file, `${name} is listed but does not exist`).toBeDefined();
      const lines = readFileSync(file.path, 'utf-8').split('\n').length;
      expect(lines, `${name} is within the limit: remove it from the list`).toBeGreaterThan(
        MAX_LINES
      );
    });
  });
});
