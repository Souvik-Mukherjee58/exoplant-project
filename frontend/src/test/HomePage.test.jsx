import React from 'react';
import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Home from '../pages/Home';
import { ANALYTICS, BENCHMARK, FEATURE_IMPORTANCE, KNOWN_TARGETS, TARGETS } from './fixture_pages';
import { pending, renderPage } from './pageTestKit';

// Characterization of the Home page. All data is SYNTHETIC (see fixture_pages.js). Home has no loading or error
// screen of its own: every part that has no data yet shows a placeholder. The failure of the lazily loaded weights
// chart is covered by LazyLoadFailures.test.jsx.

const { planetsApi, modelsApi, analyticsApi } = vi.hoisted(() => ({
  planetsApi: { getTopTargets: vi.fn(), getKnownTargets: vi.fn() },
  modelsApi: { getBenchmark: vi.fn(), getFeatureImportance: vi.fn() },
  analyticsApi: { getAnalysis: vi.fn() },
}));
vi.mock('../services/api', () => ({ planetsApi, modelsApi, analyticsApi }));
vi.mock('../components/PlanetOrbitCanvas', () => ({ default: () => <div>Orbit canvas</div> }));
vi.mock('../components/ModelWeightsChart', () => ({
  default: ({ data }) => <div>Weights chart with {data.length} bars</div>,
}));

const serveEverything = () => {
  planetsApi.getTopTargets.mockResolvedValue(TARGETS);
  planetsApi.getKnownTargets.mockResolvedValue(KNOWN_TARGETS);
  modelsApi.getBenchmark.mockResolvedValue(BENCHMARK);
  modelsApi.getFeatureImportance.mockResolvedValue(FEATURE_IMPORTANCE);
  analyticsApi.getAnalysis.mockResolvedValue(ANALYTICS);
};
const section = (testId) => within(screen.getByTestId(testId));

beforeEach(() => {
  [planetsApi, modelsApi, analyticsApi].forEach((api) =>
    Object.values(api).forEach((fn) => fn.mockReset())
  );
  serveEverything();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('Home: loaded state', () => {
  it('shows the hero with its links', async () => {
    renderPage(<Home />);
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Target Prioritization for\s*Exoplanet Spectroscopy/,
      })
    ).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /Explore 1,234\s*planets/ })).toHaveAttribute(
      'href',
      '/explorer'
    );
    expect(screen.getByRole('link', { name: 'Top targets' })).toHaveAttribute(
      'href',
      '/top-targets'
    );
    expect(screen.getByRole('link', { name: 'How it works' })).toHaveAttribute(
      'href',
      '/methodology'
    );
    expect(screen.getByText('Orbit canvas')).toBeInTheDocument();
  });

  it('shows the key numbers of the catalogue and the model', async () => {
    renderPage(<Home />);
    expect(screen.getByRole('heading', { name: 'At a glance' })).toBeInTheDocument();
    expect(await screen.findByText('1,234')).toBeInTheDocument();
    expect(screen.getByText('Planets in the catalogue')).toBeInTheDocument();
    expect(await screen.findByText('0.5000 ± 0.2500')).toBeInTheDocument();
    expect(screen.getByText('Model quality (average precision)')).toBeInTheDocument();
    expect(
      screen.getByText(/Recall@50\s+0\.750\s+·\s+42 labels, not yet human-verified/)
    ).toBeInTheDocument();
    expect(screen.getByText('Inside the habitable zone')).toBeInTheDocument();
    expect(
      await screen.findByText(
        '1% of the catalogue. An orbital distance range, not evidence of water or life'
      )
    ).toBeInTheDocument();
    expect(screen.getByText('Features explained per planet')).toBeInTheDocument();
    expect(await screen.findByText('21')).toBeInTheDocument();
  });

  it('shows the model weights chart with a text alternative and a caption', async () => {
    renderPage(<Home />);
    expect(screen.getByRole('heading', { name: 'What drives the ranking' })).toBeInTheDocument();
    expect(await screen.findByText('Weights chart with 2 bars')).toBeInTheDocument();
    expect(
      screen.getByRole('img', {
        name: 'Bar chart of model weights: Planetary Radius +0.8, Distance -0.4',
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/Planetary Radius has the largest weight/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'More charts in Analytics →' })).toHaveAttribute(
      'href',
      '/analytics'
    );
  });

  it('shows the labelled JWST targets with their out-of-fold rank and score', async () => {
    renderPage(<Home />);
    expect(
      screen.getByRole('heading', { name: 'Labelled JWST targets: where our model ranks them' })
    ).toBeInTheDocument();
    const grid = section('golden-targets-grid');
    expect(await grid.findByRole('link', { name: 'SYN-8 b' })).toHaveAttribute(
      'href',
      '/planet/SYN-8%20b'
    );
    expect(grid.getByText('OOF Rank #7')).toBeInTheDocument();
    expect(grid.getByText('Out-of-fold score')).toBeInTheDocument();
    expect(grid.getByText('55.0')).toBeInTheDocument();
    expect(grid.getByText('2.00 R⊕')).toBeInTheDocument();
    expect(grid.getByText('9.0 days')).toBeInTheDocument();
    expect(
      grid.getByText('Super-Earth planet labelled as a JWST target (label not human-verified)')
    ).toBeInTheDocument();
  });

  it('shows the new recommendations, ranked, with a link to the leaderboard', async () => {
    renderPage(<Home />);
    expect(
      screen.getByRole('heading', { name: 'New recommendations (not labelled as JWST targets)' })
    ).toBeInTheDocument();
    const grid = section('unobserved-targets-grid');
    expect(await grid.findByRole('link', { name: 'SYN-1 b' })).toBeInTheDocument();
    expect(grid.getByText('Rank #1')).toBeInTheDocument();
    expect(grid.getByText('90.0')).toBeInTheDocument();
    expect(grid.getAllByText('Why this rank →')).toHaveLength(4);
    expect(
      grid.getAllByText('Terrestrial planet that is not labelled as a JWST target').length
    ).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: 'Full leaderboard →' })).toHaveAttribute(
      'href',
      '/top-targets'
    );
  });

  it('explains how it works in five steps', async () => {
    renderPage(<Home />);
    expect(screen.getByRole('heading', { name: 'How it works' })).toBeInTheDocument();
    ['Ingest', 'Derive features', 'Rank', 'Serve', 'Explain'].forEach((step) =>
      expect(screen.getByRole('heading', { level: 3, name: step })).toBeInTheDocument()
    );
    expect(screen.getByRole('link', { name: 'Full methodology →' })).toHaveAttribute(
      'href',
      '/methodology'
    );
  });
});

describe('Home: while the data is loading', () => {
  it('shows placeholders instead of numbers and cards', () => {
    Object.values(planetsApi).forEach((fn) => fn.mockReturnValue(pending()));
    Object.values(modelsApi).forEach((fn) => fn.mockReturnValue(pending()));
    analyticsApi.getAnalysis.mockReturnValue(pending());
    renderPage(<Home />);
    expect(screen.getByText('Loading model weights…')).toBeInTheDocument();
    expect(screen.getByText('Evaluation results not loaded')).toBeInTheDocument();
    expect(screen.getByText('Habitable zone data not loaded')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Explore planets' })).toBeInTheDocument();
    expect(section('golden-targets-grid').queryAllByRole('link')).toHaveLength(0);
  });
});

describe('Home: when the API fails', () => {
  it('keeps the page and shows the same placeholders', async () => {
    const down = () => Promise.reject(new Error('network down'));
    Object.values(planetsApi).forEach((fn) => fn.mockImplementation(down));
    Object.values(modelsApi).forEach((fn) => fn.mockImplementation(down));
    analyticsApi.getAnalysis.mockImplementation(down);
    renderPage(<Home />);
    await waitFor(() => expect(planetsApi.getKnownTargets).toHaveBeenCalled());
    await waitFor(() => expect(analyticsApi.getAnalysis).toHaveBeenCalled());
    expect(
      screen.getByRole('heading', { level: 1, name: /Target Prioritization for/ })
    ).toBeInTheDocument();
    expect(screen.getByText('Evaluation results not loaded')).toBeInTheDocument();
    expect(screen.getByText('Loading model weights…')).toBeInTheDocument();
    expect(
      section('new-recommendations-section').queryAllByRole('link', { name: /^SYN-/ })
    ).toHaveLength(0);
  });
});

describe('Home: empty data', () => {
  it('shows no target cards when there are no planets', async () => {
    planetsApi.getTopTargets.mockResolvedValue([]);
    planetsApi.getKnownTargets.mockResolvedValue([]);
    renderPage(<Home />);
    await waitFor(() => expect(planetsApi.getKnownTargets).toHaveBeenCalled());
    expect(
      screen.getByRole('heading', { name: 'New recommendations (not labelled as JWST targets)' })
    ).toBeInTheDocument();
    expect(section('golden-targets-grid').queryAllByRole('link')).toHaveLength(0);
    expect(section('unobserved-targets-grid').queryAllByRole('link')).toHaveLength(0);
  });
});
