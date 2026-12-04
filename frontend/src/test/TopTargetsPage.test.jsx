import React from 'react';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import TopTargets from '../pages/TopTargets';
import { KNOWN_TARGETS, TARGETS } from './fixture_pages';
import { pending, renderPage } from './pageTestKit';

// Characterization of the TopTargets page. All data is SYNTHETIC (see fixture_pages.js). Planets appear in three
// places (podium, phone list, table); jsdom renders all of them, so the tests count with getAll* queries.

const { planetsApi } = vi.hoisted(() => ({
  planetsApi: { getTopTargets: vi.fn(), getKnownTargets: vi.fn() },
}));
vi.mock('../services/api', () => ({ planetsApi }));
vi.mock('recharts', async () => {
  const actual = await vi.importActual('recharts');
  return {
    ...actual,
    ResponsiveContainer: ({ children }) => <div data-testid="responsive-container">{children}</div>,
  };
});

const openTopTargets = async (targets = TARGETS) => {
  planetsApi.getTopTargets.mockResolvedValue(targets);
  renderPage(<TopTargets />);
  await screen.findByText(/TARGETS LOADED/);
  await waitFor(() => expect(screen.queryByText(/Retrieving target rankings/)).toBeNull());
};
const table = () => screen.getByRole('table');

beforeEach(() => {
  planetsApi.getTopTargets.mockReset();
  planetsApi.getKnownTargets.mockReset();
  planetsApi.getKnownTargets.mockResolvedValue(KNOWN_TARGETS);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('TopTargets: loaded state', () => {
  it('shows the page and section headings', async () => {
    await openTopTargets();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Top Atmospheric Spectroscopy Candidates' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Highest Ranked: First Three' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: 'Top 10 Transmission Spectroscopy Metric (TSM) vs Kempton Thresholds',
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Atmospheric Spectroscopy Leaderboard' })
    ).toBeInTheDocument();
    expect(screen.getByText('4 TARGETS LOADED')).toBeInTheDocument();
    expect(screen.getByText('Planets not labelled as JWST targets (4)')).toBeInTheDocument();
  });

  it('shows the first three as podium cards with rank, host star and TSM', async () => {
    await openTopTargets();
    expect(screen.getByText('🥇 First · #1')).toBeInTheDocument();
    expect(screen.getByText('🥈 Second · #2')).toBeInTheDocument();
    expect(screen.getByText('🥉 Third · #3')).toBeInTheDocument();
    expect(screen.getAllByText('Host Star: SYN-1').length).toBeGreaterThan(0);
    expect(screen.getAllByText('40.0').length).toBeGreaterThan(0); // SYN-1 b TSM, rounded to one decimal
    expect(
      screen.getByText('Top 1% of 100 eligible', { selector: 'span.cursor-help' })
    ).toBeInTheDocument();
  });

  it('shows a leaderboard row per planet with the rank and the percentile', async () => {
    await openTopTargets();
    const rows = within(table()).getAllByRole('row');
    expect(rows).toHaveLength(5); // header and four planets
    expect(within(rows[1]).getByRole('link', { name: 'SYN-1 b' })).toBeInTheDocument();
    expect(within(rows[1]).getByText('#1')).toBeInTheDocument();
    expect(within(rows[1]).getByText('Top 1% of 100 eligible')).toBeInTheDocument();
    expect(within(rows[1]).getByText('1.20 R⊕')).toBeInTheDocument();
    expect(within(rows[4]).getByText('SYN-4')).toBeInTheDocument();
    expect(within(table()).getByRole('columnheader', { name: 'Rank' })).toBeInTheDocument();
  });

  it('states each TSM against the Kempton cutoff of its size class', async () => {
    await openTopTargets();
    expect(screen.getAllByText('≥ 10 (Passes)').length).toBeGreaterThan(0);
    expect(screen.getAllByText('≥ 90 (Under)').length).toBeGreaterThan(0);
    expect(
      screen.getAllByText('outside Kempton (2018) size classes — extrapolated').length
    ).toBeGreaterThan(0);
    expect(screen.getAllByText('TSM not computable').length).toBeGreaterThan(0);
  });

  it('lets a planet be added to and removed from the watchlist', async () => {
    await openTopTargets();
    fireEvent.click(screen.getAllByRole('button', { name: 'Add SYN-1 b to the watchlist' })[0]);
    expect(
      screen.getAllByRole('button', { name: 'Remove SYN-1 b from the watchlist' }).length
    ).toBe(3); // podium, phone list and table all show the same planet
    fireEvent.click(
      screen.getAllByRole('button', { name: 'Remove SYN-1 b from the watchlist' })[0]
    );
    expect(screen.queryAllByRole('button', { name: 'Remove SYN-1 b from the watchlist' })).toEqual(
      []
    );
  });
});

describe('TopTargets: loading, error and empty states', () => {
  it('shows a loading message in the leaderboard', () => {
    planetsApi.getTopTargets.mockReturnValue(pending());
    renderPage(<TopTargets />);
    expect(screen.getByText(/Retrieving target rankings from DuckDB engine/)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Highest Ranked: First Three' })).toBeNull();
  });

  it('shows the loading message outside the table, which is hidden on phones', () => {
    planetsApi.getTopTargets.mockReturnValue(pending());
    renderPage(<TopTargets />);
    const message = screen.getByText(/Retrieving target rankings from DuckDB engine/);
    expect(message.closest('table')).toBeNull();
    expect(message.closest('.hidden')).toBeNull();
  });

  it('shows the loading message again, in place of the rows, while another limit loads', async () => {
    // Current behaviour, kept: the rows are not held on screen while a new request is pending.
    await openTopTargets();
    planetsApi.getTopTargets.mockReturnValue(pending());
    fireEvent.click(screen.getByRole('button', { name: 'Display top 10 targets' }));
    expect(await screen.findByText(/Retrieving target rankings/)).toBeInTheDocument();
    expect(screen.queryAllByRole('link', { name: 'SYN-1 b' })).toHaveLength(0);
  });

  it('shows the error with a Retry Query button', async () => {
    planetsApi.getTopTargets.mockRejectedValue(new Error('network down'));
    renderPage(<TopTargets />);
    expect(
      await screen.findByText('Failed to load targets: Failed to load top targets')
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry Query' })).toBeInTheDocument();
  });

  it('shows the error and the button outside the table, which is hidden on phones', async () => {
    planetsApi.getTopTargets.mockRejectedValue(new Error('network down'));
    renderPage(<TopTargets />);
    const message = await screen.findByText('Failed to load targets: Failed to load top targets');
    const retry = screen.getByRole('button', { name: 'Retry Query' });
    [message, retry].forEach((element) => {
      expect(element.closest('table')).toBeNull();
      expect(element.closest('.hidden')).toBeNull();
    });
  });

  it('loads the targets when Retry Query is clicked after a failure', async () => {
    planetsApi.getTopTargets
      .mockRejectedValueOnce(new Error('network down'))
      .mockResolvedValue(TARGETS);
    renderPage(<TopTargets />);
    fireEvent.click(await screen.findByRole('button', { name: 'Retry Query' }));
    expect(await screen.findByText('4 TARGETS LOADED')).toBeInTheDocument();
    expect(await within(table()).findByRole('link', { name: 'SYN-1 b' })).toBeInTheDocument();
    expect(screen.queryByText(/Failed to load targets/)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Retry Query' })).toBeNull();
    expect(planetsApi.getTopTargets).toHaveBeenCalledTimes(2);
  });

  it('shows an empty leaderboard without podium or chart', async () => {
    await openTopTargets([]);
    expect(screen.getByText('0 TARGETS LOADED')).toBeInTheDocument();
    expect(screen.getByText('Planets not labelled as JWST targets (0)')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Highest Ranked: First Three' })).toBeNull();
    expect(screen.queryByTestId('responsive-container')).toBeNull();
  });
});

describe('TopTargets: interactions', () => {
  it('asks for another number of targets with the limit buttons', async () => {
    await openTopTargets();
    fireEvent.click(screen.getByRole('button', { name: 'Display top 10 targets' }));
    await waitFor(() =>
      expect(planetsApi.getTopTargets).toHaveBeenLastCalledWith(
        { limit: 10, exclude_observed: true },
        expect.anything()
      )
    );
  });

  it('includes labelled planets when asked to', async () => {
    await openTopTargets();
    expect(screen.getByText('● Labelled planets are left out')).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('checkbox', { name: 'Include planets labelled as JWST targets' })
    );
    expect(
      await screen.findByText('● One ranking, including labelled planets (out-of-fold scores)')
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(planetsApi.getTopTargets).toHaveBeenLastCalledWith(
        { limit: 25, exclude_observed: false },
        expect.anything()
      )
    );
  });

  it('switches to the labelled targets and their out-of-fold ranks', async () => {
    await openTopTargets();
    fireEvent.click(screen.getByRole('button', { name: /Labelled JWST Targets/ }));
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Labelled JWST Targets: Out-Of-Fold Ranks',
      })
    ).toBeInTheDocument();
    expect(await within(table()).findByRole('link', { name: 'SYN-8 b' })).toBeInTheDocument();
    expect(within(table()).getByRole('columnheader', { name: 'OOF Rank' })).toBeInTheDocument();
    expect(within(table()).getByText('#7')).toBeInTheDocument();
    expect(screen.getByText('How These Scores Are Computed')).toBeInTheDocument();
    expect(
      screen.queryByRole('checkbox', { name: 'Include planets labelled as JWST targets' })
    ).toBeNull();
    expect(planetsApi.getKnownTargets).toHaveBeenCalledTimes(1);
  });

  it('shows an error when the labelled targets cannot be loaded', async () => {
    planetsApi.getKnownTargets.mockRejectedValue(new Error('network down'));
    await openTopTargets();
    fireEvent.click(screen.getByRole('button', { name: /Labelled JWST Targets/ }));
    expect(
      await screen.findByText('Failed to load targets: Failed to load known JWST targets')
    ).toBeInTheDocument();
  });

  it('loads the labelled targets when Retry Query is clicked after a failure', async () => {
    planetsApi.getKnownTargets
      .mockRejectedValueOnce(new Error('network down'))
      .mockResolvedValue(KNOWN_TARGETS);
    await openTopTargets();
    fireEvent.click(screen.getByRole('button', { name: /Labelled JWST Targets/ }));
    fireEvent.click(await screen.findByRole('button', { name: 'Retry Query' }));
    await screen.findByRole('table');
    expect(await within(table()).findByRole('link', { name: 'SYN-8 b' })).toBeInTheDocument();
    expect(screen.queryByText(/Failed to load targets/)).toBeNull();
    expect(planetsApi.getKnownTargets).toHaveBeenCalledTimes(2);
  });
});
