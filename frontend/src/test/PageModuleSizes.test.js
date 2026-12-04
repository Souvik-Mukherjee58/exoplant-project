import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Pages, their feature components and the shared components stay small: the eight big pages were 290-800 lines each
// and four components 373-503 lines before they were split.
// The limit has no exceptions: no list of pages, and no per-file override, may exempt a file from it.
const SRC = resolve(__dirname, '..');
const ROOTS = ['pages', 'features', 'components'];
const MAX_LINES = 250;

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

describe('page, feature and component file sizes', () => {
  it('finds the pages and the components', () => {
    expect(files.map((f) => f.name)).toContain('pages/About.jsx');
    expect(files.map((f) => f.name)).toContain('components/QuickSearchModal.jsx');
  });

  it.each(files)('$name stays within the line limit', ({ path, name }) => {
    const lines = readFileSync(path, 'utf-8').split('\n').length;
    expect(lines, `${name} has ${lines} lines (limit ${MAX_LINES})`).toBeLessThanOrEqual(MAX_LINES);
  });

  it('has no exception list or per-file override', () => {
    // The pattern is a regular expression so that this file does not match itself.
    const exemption =
      /\b(?:[A-Z_]*(?:EXCEPTION|ALLOW|IGNORE|SKIP|EXEMPT|WAIVER)[A-Z_]*|\w*(?:exceptions|allowlist|ignored|exempt)\w*)\s*=\s*\[/i;
    const source = readFileSync(__filename, 'utf-8');
    expect(source).not.toMatch(exemption);
    expect(source).not.toMatch(/\.includes\(name\)\)\s*return/);
  });
});
