import React from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Methodology from '../pages/Methodology';
import { pending, renderPage } from './pageTestKit';

// What Methodology.test.jsx does not cover: the tabs, the sections and the state before the weights arrive.
// That file pins the live weights; this one leaves it untouched. All data is SYNTHETIC.

const { methodologyApi } = vi.hoisted(() => ({ methodologyApi: { getWeights: vi.fn() } }));
vi.mock('../services/api', () => ({ methodologyApi }));

// SYNTHETIC TEST DATA: percentages that do not describe the real scorer.
const WEIGHTS = {
  percentages: {
    planetary_relevance: 41,
    observational_accessibility: 22,
    stellar_characteristics: 17,
    data_quality: 12,
    anomaly_score: 8,
  },
};

const tab = (name) => fireEvent.click(screen.getByRole('button', { name }));
const heading = (name) => screen.queryByRole('heading', { name });

beforeEach(() => {
  methodologyApi.getWeights.mockReset();
  methodologyApi.getWeights.mockResolvedValue(WEIGHTS);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('Methodology: the page and its tabs', () => {
  it('shows the heading and the scoring framework first', () => {
    renderPage(<Methodology />);
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Prioritization Methodology & Scientific Gating',
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Scoring Framework & Feature Weighting' })
    ).toBeInTheDocument();
    expect(heading('Why prioritise targets')).toBeNull();
    ['Scientific Context', 'Data Pipeline', 'Scoring Framework', 'Scientific Constraints'].forEach(
      (name) => expect(screen.getByRole('button', { name: new RegExp(name) })).toBeInTheDocument()
    );
  });

  it('shows the scientific context', () => {
    renderPage(<Methodology />);
    tab(/Scientific Context/);
    expect(screen.getByRole('heading', { name: 'Why prioritise targets' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Observational Time Scarcity' })
    ).toBeInTheDocument();
    expect(heading('Scoring Framework & Feature Weighting')).toBeNull();
  });

  it('shows the four pipeline steps and the known mass-radius defect', () => {
    renderPage(<Methodology />);
    tab(/Data Pipeline/);
    expect(screen.getByRole('heading', { name: 'Data pipeline' })).toBeInTheDocument();
    [
      '01 // Ingestion & Manifest Validation',
      '02 // Physical Fallbacks',
      '03 // Spectroscopic Feature Extraction',
      '04 // Parquet Columnar Storage',
    ].forEach((step) => expect(screen.getByText(step)).toBeInTheDocument());
    expect(screen.getByText(/Known defect: above 1\.23 R⊕/)).toBeInTheDocument();
  });

  it('shows the three guardrails', () => {
    renderPage(<Methodology />);
    tab(/Scientific Constraints/);
    expect(
      screen.getByRole('heading', { name: 'Scientific Constraints & Guardrails' })
    ).toBeInTheDocument();
    [
      '01 // No Extraterrestrial Claims',
      '02 // Missing Data',
      '03 // Habitable Zone Approximations',
    ].forEach((item) => expect(screen.getByText(item)).toBeInTheDocument());
    expect(
      screen.getByText(/A high priority score is not a probability of life/)
    ).toBeInTheDocument();
  });

  it('shows every section in the full document', () => {
    renderPage(<Methodology />);
    tab(/Full Methodology Document/);
    [
      'Why prioritise targets',
      'Data pipeline',
      'Scoring Framework & Feature Weighting',
      'Scientific Constraints & Guardrails',
    ].forEach((name) => expect(screen.getByRole('heading', { name })).toBeInTheDocument());
  });
});

describe('Methodology: the scorer weights', () => {
  it('shows each category weight and the formula tree once the weights arrive', async () => {
    renderPage(<Methodology />);
    expect(await screen.findByText('● Live Scorer Config')).toBeInTheDocument();
    ['Planetary', 'Accessibility', 'Stellar', 'Completeness', 'Anomaly'].forEach((label) =>
      expect(screen.getByText(label)).toBeInTheDocument()
    );
    ['41%', '22%', '17%', '12%', '8%'].forEach((value) =>
      expect(screen.getByText(value)).toBeInTheDocument()
    );
    expect(screen.getByText(/Planetary Relevance \(41%\)/)).toBeInTheDocument();
    expect(screen.getByText(/Anomaly Index \(8%\)/)).toBeInTheDocument();
  });

  it('shows placeholders while the weights load', () => {
    methodologyApi.getWeights.mockReturnValue(pending());
    renderPage(<Methodology />);
    expect(screen.getByText('Loading Scorer Config...')).toBeInTheDocument();
    expect(screen.getAllByText('—%')).toHaveLength(5);
  });

  it('keeps the placeholders, with no error message, when the weights cannot be loaded', async () => {
    methodologyApi.getWeights.mockRejectedValue(new Error('network down'));
    renderPage(<Methodology />);
    await waitFor(() => expect(methodologyApi.getWeights).toHaveBeenCalled());
    expect(screen.getByText('Loading Scorer Config...')).toBeInTheDocument();
    expect(screen.getAllByText('—%')).toHaveLength(5);
    expect(screen.queryByText(/Failed/)).toBeNull();
  });
});
