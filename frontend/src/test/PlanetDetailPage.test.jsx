import React from 'react';
import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PlanetDetail from '../pages/PlanetDetail';
import { DETAIL } from './fixture_pages';
import { pending, renderPage } from './pageTestKit';

// Characterization of the PlanetDetail page. All data is SYNTHETIC (see fixture_pages.js). The orbit canvas and the
// SHAP waterfall are replaced by stubs that print the props the page gives them, so those can be pinned as text.

const { planetsApi } = vi.hoisted(() => ({ planetsApi: { getByName: vi.fn() } }));
vi.mock('../services/api', () => ({ planetsApi }));
vi.mock('../components/PlanetOrbitCanvas', () => ({
  default: ({ initialPlanet, customPlanet }) => (
    <div>
      Orbit canvas preset {initialPlanet} type {customPlanet.type}
    </div>
  ),
}));
vi.mock('../components/ShapWaterfall', () => ({
  default: ({ planetName, mlRank, rankDelta }) => (
    <div>
      SHAP waterfall of {planetName} rank {mlRank} delta {rankDelta}
    </div>
  ),
}));

const openDetail = async (planet = DETAIL) => {
  planetsApi.getByName.mockResolvedValue(planet);
  renderPage(<PlanetDetail />, { path: '/planet/:planetName', route: '/planet/SYN-1%20b' });
  await screen.findByRole('heading', { level: 1 });
};
const tab = (name) => fireEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
  planetsApi.getByName.mockReset();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('PlanetDetail: loaded state', () => {
  it('shows the hero: name, discovery method, host star, rank and score', async () => {
    await openDetail();
    expect(screen.getByRole('heading', { level: 1, name: 'SYN-1 b' })).toBeInTheDocument();
    expect(screen.getByText('Inside HZ')).toBeInTheDocument();
    expect(screen.getByText('Discovery: Transit')).toBeInTheDocument();
    expect(screen.getByText('Host Star: SYN-1 • Distance: 55.0 pc (179.4 ly)')).toBeInTheDocument();
    expect(screen.getByText('Top 5% of 100 eligible')).toBeInTheDocument();
    expect(screen.getByText('Score: 85.4')).toBeInTheDocument();
    expect(screen.getByText('Priority Rank')).toBeInTheDocument();
    expect(screen.getAllByText(/#5/)).toHaveLength(2); // the rank, and the badge of the SHAP tab
    expect(screen.getByText(/▲ \+3/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Compare' })).toHaveAttribute(
      'href',
      '/compare?planet_a=SYN-1%20b'
    );
  });

  it('shows the planetary and stellar parameters on the first tab', async () => {
    await openDetail();
    expect(screen.getByRole('heading', { name: 'Planet and host star' })).toBeInTheDocument();
    expect(screen.getByText('Planetary Physical Parameters')).toBeInTheDocument();
    expect(screen.getByText('1.63 R⊕')).toBeInTheDocument();
    expect(screen.getByText('Measured Mass')).toBeInTheDocument();
    expect(screen.getByText('5.00 M⊕')).toBeInTheDocument();
    expect(screen.getByText('384.8 days')).toBeInTheDocument();
    expect(screen.getByText('650 K')).toBeInTheDocument();
    expect(screen.getByText('Host Star & Observation Geometry')).toBeInTheDocument();
    expect(screen.getByText('0.90 R☉')).toBeInTheDocument();
    expect(screen.getByText('5600 K')).toBeInTheDocument();
    expect(screen.getByText('0.18')).toBeInTheDocument();
  });

  it('explains the ranking in a summary', async () => {
    await openDetail();
    expect(screen.getByRole('heading', { name: 'Ranking Summary' })).toBeInTheDocument();
    expect(
      screen.getByText(/SYN-1 b has a ranking score of 85\.4\/100 \(not a probability\)\./)
    ).toBeInTheDocument();
  });

  it('chooses the orbit preset and planet type from the planet', async () => {
    await openDetail();
    expect(
      screen.getByText('Orbit canvas preset trappist1e type Inside model HZ')
    ).toBeInTheDocument();
  });

  it('labels where the mass comes from', async () => {
    await openDetail({ ...DETAIL, mass_source: 'chen_kipping_2017' });
    expect(screen.getByText('Estimated Mass (Chen & Kipping 2017)')).toBeInTheDocument();
  });

  it('says when the provenance of the mass is not recorded', async () => {
    await openDetail({ ...DETAIL, mass_source: undefined, mass_is_estimated: undefined });
    expect(screen.getByText('Mass (provenance not recorded)')).toBeInTheDocument();
  });
});

describe('PlanetDetail: planets with missing data', () => {
  it('marks parameters that the archive does not report', async () => {
    await openDetail({
      ...DETAIL,
      planet_radius: null,
      planet_mass: null,
      stellar_radius: null,
      explanation: 'A synthetic explanation.',
    });
    expect(screen.getAllByText('not in archive').length).toBeGreaterThanOrEqual(3);
    expect(screen.getByText('A synthetic explanation.')).toBeInTheDocument();
  });

  it('shows an unranked planet with the reason', async () => {
    await openDetail({
      ...DETAIL,
      priority_score: null,
      priority_rank: null,
      rank_delta: null,
      exclusion_reason: 'non-transiting',
    });
    expect(screen.getByText('Eligibility')).toBeInTheDocument();
    expect(screen.getByText('Unranked (non-transiting)')).toBeInTheDocument();
    expect(screen.queryByText('Priority Rank')).toBeNull();
  });

  it('shows the habitability heuristic when the record has one', async () => {
    await openDetail({ ...DETAIL, target_priority_score: 40 });
    expect(screen.getByText('Habitability heuristic (not used for ranking)')).toBeInTheDocument();
    expect(screen.getByText('40.0')).toBeInTheDocument();
  });
});

describe('PlanetDetail: loading, error and not found', () => {
  it('shows a loading message', () => {
    planetsApi.getByName.mockReturnValue(pending());
    renderPage(<PlanetDetail />, { path: '/planet/:planetName', route: '/planet/SYN-1%20b' });
    expect(
      screen.getByText('Loading astrophysical parameters & Linear SHAP attributions...')
    ).toBeInTheDocument();
  });

  it('shows the error with a Retry Target button and a link back to the explorer', async () => {
    planetsApi.getByName.mockRejectedValue(new Error('network down'));
    renderPage(<PlanetDetail />, { path: '/planet/:planetName', route: '/planet/SYN-1%20b' });
    expect(
      await screen.findByText('Target retrieval error: Failed to load planet: SYN-1 b')
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '← Back to Explorer' })).toHaveAttribute(
      'href',
      '/explorer'
    );
    expect(screen.getByRole('button', { name: 'Retry Target' })).toBeInTheDocument();
  });

  it('loads the planet when Retry Target is clicked after a failure', async () => {
    planetsApi.getByName.mockRejectedValueOnce(new Error('network down')).mockResolvedValue(DETAIL);
    renderPage(<PlanetDetail />, { path: '/planet/:planetName', route: '/planet/SYN-1%20b' });
    fireEvent.click(await screen.findByRole('button', { name: 'Retry Target' }));
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.queryByText(/Target retrieval error/)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Retry Target' })).toBeNull();
    expect(planetsApi.getByName).toHaveBeenCalledTimes(2);
  });

  it('says so when the planet is not in the catalogue', async () => {
    planetsApi.getByName.mockResolvedValue(null);
    renderPage(<PlanetDetail />, { path: '/planet/:planetName', route: '/planet/SYN-1%20b' });
    expect(
      await screen.findByText('Planet target not found in active catalog.')
    ).toBeInTheDocument();
  });
});

describe('PlanetDetail: tabs', () => {
  it('shows the SHAP attribution with the rank of the planet', async () => {
    await openDetail();
    tab(/Linear SHAP Attribution/);
    expect(
      screen.getByRole('heading', { name: 'Linear SHAP Feature Attribution' })
    ).toBeInTheDocument();
    expect(screen.getByText('SHAP waterfall of SYN-1 b rank 5 delta 3')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Planet and host star' })).toBeNull();
  });

  it('gives no attribution for a planet that the model does not rank', async () => {
    await openDetail({
      ...DETAIL,
      eligible_for_transmission: false,
      exclusion_reason: 'non-transiting',
    });
    tab(/Linear SHAP Attribution/);
    expect(
      screen.getByText(/No attribution: the model does not rank this planet/)
    ).toBeInTheDocument();
    expect(screen.queryByText(/SHAP waterfall of/)).toBeNull();
  });

  it('lists the follow-up methods that fit the planet', async () => {
    await openDetail();
    expect(screen.getByRole('button', { name: /Observation Protocols\s*4/ })).toBeInTheDocument();
    tab(/Observation Protocols/);
    expect(screen.getByText('4 METHODS')).toBeInTheDocument();
    [
      'Transmission Spectroscopy (JWST NIRSpec / HST WFC3)',
      'Secondary Eclipse / Thermal Emission',
      'High-Precision Radial Velocity (ESPRESSO / HARPS-N)',
      'Direct Imaging (feasibility not assessed)',
    ].forEach((title) => expect(screen.getByRole('heading', { name: title })).toBeInTheDocument());
    expect(screen.getByText(/at most ~36 mas for a circular orbit/)).toBeInTheDocument();
  });

  it('lists only the generic radial velocity method for a planet that does not transit', async () => {
    await openDetail({
      ...DETAIL,
      is_transiting: false,
      equilibrium_temperature: 300,
      semi_major_axis: null,
    });
    tab(/Observation Protocols/);
    expect(screen.getByText('1 METHODS')).toBeInTheDocument();
  });

  it('shows every section in the full dossier', async () => {
    await openDetail();
    tab(/Full Target Dossier/);
    [
      'Planet and host star',
      'Linear SHAP Feature Attribution',
      'Possible Follow-Up Methods',
    ].forEach((name) => expect(screen.getByRole('heading', { name })).toBeInTheDocument());
  });
});
