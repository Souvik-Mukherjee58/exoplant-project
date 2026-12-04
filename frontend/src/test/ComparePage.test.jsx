import React, { StrictMode } from 'react';
import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Compare from '../pages/Compare';
import { PLANETS } from './fixture_pages';
import { pending, renderPage } from './pageTestKit';

// Characterization of the Compare page. All data is SYNTHETIC (see fixture_pages.js). The page has no loading screen
// of its own: until planets arrive it shows the empty selection. If they cannot be loaded it shows an error with a Retry.

const { planetsApi } = vi.hoisted(() => ({ planetsApi: { getAll: vi.fn() } }));
vi.mock('../services/api', () => ({ planetsApi }));
vi.mock('../components/DifferentialSHAPComparison', () => ({
  default: ({ planetA, planetB }) => (
    <div>
      SHAP difference of {planetA} and {planetB}
    </div>
  ),
}));

const openCompare = async (route = '/compare', planets = PLANETS, { strict = false } = {}) => {
  planetsApi.getAll.mockResolvedValue(planets);
  renderPage(
    strict ? (
      <StrictMode>
        <Compare />
      </StrictMode>
    ) : (
      <Compare />
    ),
    {
      path: '/compare',
      route,
    }
  );
  await screen.findByRole('heading', { name: 'Side-by-side parameters' });
};
const listButton = (name) => screen.getByRole('button', { name: new RegExp(`^${name}`) });
const targetCount = (n) => screen.getByText(`${n} TARGETS`);

beforeEach(() => {
  planetsApi.getAll.mockReset();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('Compare: loaded state', () => {
  it('shows the headings and, with no choice made, the first two planets', async () => {
    await openCompare();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Multi-Target Comparative Analysis' })
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Target Selector (Max 4)' })).toBeInTheDocument();
    targetCount(2);
    expect(screen.getByText('Target #1')).toBeInTheDocument();
    expect(screen.getByText('Target #2')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'SYN-1 b' })).toHaveAttribute(
      'href',
      '/planet/SYN-1%20b'
    );
    expect(screen.getByRole('link', { name: 'SYN-2 b' })).toBeInTheDocument();
  });

  it('shows the parameters, rank and score of each target', async () => {
    await openCompare();
    expect(screen.getByText('Host: SYN-1')).toBeInTheDocument();
    expect(screen.getByText('1.20 R⊕')).toBeInTheDocument();
    expect(screen.getByText('10.0 days')).toBeInTheDocument();
    expect(screen.getByText('Priority Score (#1)')).toBeInTheDocument();
    expect(screen.getAllByText('90.0')).toHaveLength(2); // the card, and the catalogue list
    expect(screen.getByText('Inside HZ')).toBeInTheDocument();
  });

  it('shows the SHAP difference of the first two targets', async () => {
    await openCompare();
    expect(
      screen.getByRole('heading', { name: 'Linear SHAP Differential Feature Impact (Δφ)' })
    ).toBeInTheDocument();
    expect(screen.getByText('Attributions of SYN-1 b minus those of SYN-2 b')).toBeInTheDocument();
    expect(screen.getByText('SHAP difference of SYN-1 b and SYN-2 b')).toBeInTheDocument();
  });

  it('starts from the planets named in the address, ignoring case', async () => {
    await openCompare('/compare?planet_a=syn-3%20b&planet_b=SYN-4%20b');
    targetCount(2);
    expect(screen.getByText('SHAP difference of SYN-3 b and SYN-4 b')).toBeInTheDocument();
  });

  it('starts from one named planet when it is the only match', async () => {
    await openCompare('/compare?planet_a=SYN-3%20b');
    targetCount(1);
    expect(screen.queryByText(/SHAP difference of/)).toBeNull();
    expect(screen.queryByRole('heading', { name: /Linear SHAP Differential/ })).toBeNull();
  });
});

describe('Compare: choosing targets', () => {
  it('filters the catalogue list by name', async () => {
    await openCompare();
    fireEvent.change(screen.getByRole('textbox', { name: 'Filter the catalog by planet name' }), {
      target: { value: 'syn-4' },
    });
    expect(listButton('SYN-4 b')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^SYN-3 b/ })).toBeNull();
  });

  it('adds a target, up to four, and removes one with its cross', async () => {
    await openCompare();
    fireEvent.click(listButton('SYN-3 b'));
    targetCount(3);
    fireEvent.click(listButton('SYN-4 b'));
    targetCount(4);
    fireEvent.click(listButton('SYN-5 b'));
    targetCount(4); // the fifth is not added
    expect(screen.getByText('Selected Targets:')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: '×' })[0]);
    targetCount(3);
    expect(screen.queryByText('Target #4')).toBeNull();
  });

  it('removes a target by choosing it again in the list', async () => {
    await openCompare();
    fireEvent.click(listButton('SYN-2 b'));
    targetCount(1);
    expect(screen.queryByText(/SHAP difference of/)).toBeNull();
  });

  const removeBoth = () => {
    fireEvent.click(listButton('SYN-1 b'));
    fireEvent.click(listButton('SYN-2 b'));
  };
  const expectEmptyState = () => {
    expect(
      screen.getByRole('heading', { name: 'No Exoplanet Targets Selected' })
    ).toBeInTheDocument();
    expect(screen.queryByText(/TARGETS$/)).toBeNull();
    expect(screen.queryByText('Selected Targets:')).toBeNull();
  };

  it('shows the empty state when every target is removed', async () => {
    await openCompare();
    removeBoth();
    expectEmptyState();
  });

  it('keeps the empty state, and does not bring the first two planets back, in StrictMode', async () => {
    await openCompare('/compare', PLANETS, { strict: true });
    targetCount(2);
    removeBoth();
    expectEmptyState();
    await Promise.resolve(); // let any effect that would re-select settle
    expectEmptyState();
  });

  it('applies the default pair on the first load in StrictMode', async () => {
    await openCompare('/compare', PLANETS, { strict: true });
    targetCount(2);
    expect(screen.getByRole('link', { name: 'SYN-1 b' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'SYN-2 b' })).toBeInTheDocument();
  });

  it('lets a target be chosen again after the selection was emptied', async () => {
    await openCompare();
    removeBoth();
    fireEvent.click(listButton('SYN-3 b'));
    targetCount(1);
    expect(screen.getByRole('link', { name: 'SYN-3 b' })).toBeInTheDocument();
  });
});

describe('Compare: without planets', () => {
  it('shows the empty selection while the catalogue loads', () => {
    planetsApi.getAll.mockReturnValue(pending());
    renderPage(<Compare />, { path: '/compare', route: '/compare' });
    expect(
      screen.getByRole('heading', { name: 'No Exoplanet Targets Selected' })
    ).toBeInTheDocument();
  });

  it('shows an error with a Retry Catalog button when the catalogue fails', async () => {
    planetsApi.getAll.mockRejectedValue(new Error('network down'));
    renderPage(<Compare />, { path: '/compare', route: '/compare' });
    expect(
      await screen.findByText('Failed to load catalog: Failed to load exoplanet data')
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry Catalog' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'No Exoplanet Targets Selected' })).toBeNull();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Multi-Target Comparative Analysis' })
    ).toBeInTheDocument();
  });

  it('loads the catalogue when Retry Catalog is clicked after a failure', async () => {
    planetsApi.getAll.mockRejectedValueOnce(new Error('network down')).mockResolvedValue(PLANETS);
    renderPage(<Compare />, { path: '/compare', route: '/compare' });
    fireEvent.click(await screen.findByRole('button', { name: 'Retry Catalog' }));
    expect(
      await screen.findByRole('heading', { name: 'Side-by-side parameters' })
    ).toBeInTheDocument();
    targetCount(2);
    expect(screen.queryByText(/Failed to load catalog/)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Retry Catalog' })).toBeNull();
    expect(planetsApi.getAll).toHaveBeenCalledTimes(2);
  });

  it('shows the empty selection for an empty catalogue', async () => {
    planetsApi.getAll.mockResolvedValue([]);
    renderPage(<Compare />, { path: '/compare', route: '/compare' });
    await vi.waitFor(() => expect(planetsApi.getAll).toHaveBeenCalled());
    expect(screen.getByText(/Select targets from the catalog sidebar/)).toBeInTheDocument();
  });
});
