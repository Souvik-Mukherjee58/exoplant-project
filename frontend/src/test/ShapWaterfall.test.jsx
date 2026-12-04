import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import ShapWaterfall from '../components/ShapWaterfall';
import { explainabilityApi } from '../services/api';

vi.mock('../services/api', () => ({
  explainabilityApi: {
    getPlanetExplanation: vi.fn(),
  },
}));

describe('ShapWaterfall Component (Linear SHAP)', () => {
  const mockKepler452bExplanation = {
    planet_name: 'Kepler-452 b',
    priority_score: 85.4,
    citation: 'Lundberg & Lee (2017, NeurIPS)',
    base_logit: -1.234,
    final_logit: 1.766,
    converted_percentile: 85.4,
    mathematical_invariants: {
      base_margin: -1.234,
      sum_shap_margin: 3.0,
      predicted_margin: 1.766,
      reconstruction_error: 0.0,
    },
    top_positive_drivers: [
      {
        feature: 'transit_depth',
        shap_value: 1.5,
        feature_value: 1200.0,
        abs_importance: 1.5,
      },
      {
        feature: 'transmission_snr_proxy',
        shap_value: 0.014,
        feature_value: 2.5,
        abs_importance: 0.014,
      },
    ],
    top_negative_barriers: [
      {
        feature: 'k_magnitude',
        shap_value: -0.021,
        feature_value: 14.5,
        abs_importance: 0.021,
      },
    ],
    full_waterfall: [
      {
        feature: 'transit_depth',
        shap_value: 1.5,
        feature_value: 1200.0,
        abs_importance: 1.5,
      },
      {
        feature: 'transmission_snr_proxy',
        shap_value: 0.014,
        feature_value: 2.5,
        abs_importance: 0.014,
      },
      {
        feature: 'k_magnitude',
        shap_value: -0.021,
        feature_value: 14.5,
        abs_importance: 0.021,
      },
    ],
  };

  it('renders Linear SHAP explanation for Kepler-452 b with log-odds units and Lundberg & Lee citation', async () => {
    explainabilityApi.getPlanetExplanation.mockResolvedValueOnce(mockKepler452bExplanation);

    render(<ShapWaterfall planetName="Kepler-452 b" mlRank={5} rankDelta={2} />);

    // Initial loading indicator
    expect(
      screen.getByText(/Computing exact Linear SHAP feature attributions/i)
    ).toBeInTheDocument();

    // Await async fetch resolution
    await waitFor(() => {
      expect(screen.getByText('Linear SHAP Interpretability Waterfall')).toBeInTheDocument();
    });

    // 1. Citation (Lundberg & Lee 2017, NeurIPS)
    expect(screen.getByText('Lundberg & Lee (2017, NeurIPS)')).toBeInTheDocument();

    // 2. Units: Δ log-odds
    const deltaLogOddsLabels = screen.getAllByText(/Δ log-odds/i);
    expect(deltaLogOddsLabels.length).toBeGreaterThan(0);

    // 3. Base Value (w₀)
    expect(screen.getByText('-1.234')).toBeInTheDocument();
    expect(screen.getByText('Base Value (w₀)')).toBeInTheDocument();

    // 4. Final Logit
    expect(screen.getByText('+1.766')).toBeInTheDocument();
    expect(screen.getByText('Final Logit (w·x + w₀)')).toBeInTheDocument();

    // 5. Model score: sigma(logit) x 100 is a ranking score, never presented as a percentile or calibrated
    expect(screen.getByText(/85\.4/)).toBeInTheDocument();
    expect(screen.getByText('Model Score')).toBeInTheDocument();
    expect(screen.getByText(/not a calibrated probability/i)).toBeInTheDocument();
    expect(screen.queryByText(/Converted Percentile/i)).not.toBeInTheDocument();

    // 6. No contribution displays as 0.0 when |phi| > 0.01
    // The value 0.014 must render as +0.014 Δ log-odds, never 0.0 or 0.00
    expect(screen.getByText('+0.014 Δ log-odds')).toBeInTheDocument();
    expect(screen.getByText('-0.021 Δ log-odds')).toBeInTheDocument();
    expect(screen.queryByText('0.0 Δ log-odds')).not.toBeInTheDocument();
    expect(screen.queryByText('0.00 Δ log-odds')).not.toBeInTheDocument();
  });

  it('shows missing values as missing and a genuine zero as zero', async () => {
    const show = async (explanation) => {
      explainabilityApi.getPlanetExplanation.mockResolvedValueOnce(explanation);
      const { container, unmount } = render(<ShapWaterfall planetName="X b" />);
      await screen.findByText('Linear SHAP Interpretability Waterfall');
      const { textContent } = container;
      unmount();
      return textContent;
    };
    const item = { feature: 'f', display_name: 'F', raw_value: 'N/A', abs_importance: 1 };
    let text = await show({ planet_name: 'X b', top_positive_drivers: [item], full_waterfall: [] });
    expect(text).toContain('Base Value (w₀)—');
    expect(text).toContain('Net Feature Shift (Σ φᵢ)—');
    expect(text).toContain('Final Logit (w·x + w₀)—');
    expect(text).toContain('Reconstruction residual: —');
    expect(text).not.toMatch(/0\.000|NaN|undefined/);
    const zero = {
      base_margin: 0,
      sum_shap_margin: 0,
      predicted_margin: 0,
      reconstruction_error: 0,
    };
    text = await show({
      mathematical_invariants: zero,
      top_positive_drivers: [{ ...item, shap_value: 0 }],
    });
    expect(text).toContain('Base Value (w₀)0.000');
    expect(text).toContain('Net Feature Shift (Σ φᵢ)0.000');
    expect(text).toContain('Final Logit (w·x + w₀)0.000');
    expect(text).toContain('0.000 Δ log-odds');
    expect(text).toContain('Reconstruction residual: 0.00e+0');
  });

  it('says when the explained score is not the served score (labelled planets are scored out-of-fold)', async () => {
    explainabilityApi.getPlanetExplanation.mockResolvedValueOnce({
      ...mockKepler452bExplanation,
      ml_priority_score: 85.4,
      served_priority_score: 61.27,
      explains_served_score: false,
    });
    render(<ShapWaterfall planetName="Kepler-452 b" mlRank={5} rankDelta={2} />);
    const note = await screen.findByRole('note');
    expect(note.textContent).toContain('production model');
    expect(note.textContent).toContain('85.4');
    expect(note.textContent).toContain('61.3');
    expect(note.textContent).toContain('out-of-fold');
  });

  it('shows no such note when the explanation explains the served score', async () => {
    explainabilityApi.getPlanetExplanation.mockResolvedValueOnce({
      ...mockKepler452bExplanation,
      ml_priority_score: 85.4,
      served_priority_score: 85.41,
      explains_served_score: true,
    });
    render(<ShapWaterfall planetName="Kepler-452 b" mlRank={5} rankDelta={2} />);
    await screen.findByText('Linear SHAP Interpretability Waterfall');
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
  });
});

// The states, the badges, the order of the list and the toggle. All data is SYNTHETIC: invented features and numbers.
describe('ShapWaterfall: states, badges and the list', () => {
  const FEATURES = [
    { feature: 'f_small', display_name: 'Synthetic small', raw_value: '2.5', shap_value: 0.014 },
    { feature: 'f_big', display_name: 'Synthetic big', raw_value: '1200', shap_value: 1.5 },
    { feature: 'f_neg', display_name: 'Synthetic negative', raw_value: '14.5', shap_value: -0.7 },
  ].map((item) => ({ ...item, abs_importance: Math.abs(item.shap_value) }));
  const EXPLANATION = {
    planet_name: 'SYN-1 b',
    priority_score: 70,
    mathematical_invariants: {
      base_margin: -1,
      sum_shap_margin: 0.814,
      predicted_margin: -0.186,
      reconstruction_error: 1e-9,
    },
    top_positive_drivers: [FEATURES[0], FEATURES[1]],
    top_negative_barriers: [FEATURES[2]],
    full_waterfall: FEATURES, // deliberately not sorted: the full view keeps this order
  };
  const names = () =>
    screen.getAllByText(/^Synthetic (small|big|negative)$/).map((node) => node.textContent);
  const open = async (props = {}, explanation = EXPLANATION) => {
    explainabilityApi.getPlanetExplanation.mockResolvedValueOnce(explanation);
    render(<ShapWaterfall planetName="SYN-1 b" {...props} />);
    await screen.findByText('Linear SHAP Interpretability Waterfall');
  };

  it('says why when the explanation cannot be computed, with the detail of the API if it sends one', async () => {
    explainabilityApi.getPlanetExplanation.mockRejectedValueOnce({
      response: { data: { detail: 'No model for this planet' } },
    });
    render(<ShapWaterfall planetName="SYN-1 b" />);
    expect(
      await screen.findByText(
        'Interpretability breakdown unavailable for this target: No model for this planet'
      )
    ).toBeInTheDocument();
  });

  it('uses its own wording when the API gives no detail', async () => {
    explainabilityApi.getPlanetExplanation.mockRejectedValueOnce(new Error('network down'));
    render(<ShapWaterfall planetName="SYN-1 b" />);
    expect(
      await screen.findByText(
        'Interpretability breakdown unavailable for this target: Failed to compute Linear SHAP explanation'
      )
    ).toBeInTheDocument();
  });

  it('asks for nothing and keeps the loading message while there is no planet name', () => {
    explainabilityApi.getPlanetExplanation.mockClear();
    render(<ShapWaterfall />);
    expect(explainabilityApi.getPlanetExplanation).not.toHaveBeenCalled();
    expect(
      screen.getByText(/Computing exact Linear SHAP feature attributions/)
    ).toBeInTheDocument();
  });

  it('shows the rank and the rank shift of the planet', async () => {
    await open({ mlRank: 5, rankDelta: 2 });
    expect(screen.getByText('ML Rank')).toBeInTheDocument();
    expect(screen.getByText('#5')).toBeInTheDocument();
    expect(screen.getByText('Rank Shift vs Heuristic')).toBeInTheDocument();
    expect(screen.getByText('▲ +2')).toBeInTheDocument();
  });

  it('shows a fall in rank, and no shift as zero', async () => {
    await open({ mlRank: 9, rankDelta: -3 });
    expect(screen.getByText('▼ -3')).toBeInTheDocument();
    cleanup();
    await open({ mlRank: 9, rankDelta: 0 });
    expect(screen.getByText('— 0')).toBeInTheDocument();
  });

  it('shows neither badge when it is given neither', async () => {
    await open();
    expect(screen.queryByText('ML Rank')).toBeNull();
    expect(screen.queryByText('Rank Shift vs Heuristic')).toBeNull();
  });

  it('lists the key drivers and barriers by importance, with value and signed contribution', async () => {
    await open();
    expect(
      screen.getByRole('heading', { name: 'Key Physical Drivers & Barriers (Δ log-odds)' })
    ).toBeInTheDocument();
    expect(names()).toEqual(['Synthetic big', 'Synthetic negative', 'Synthetic small']);
    expect(screen.getByText('(1200)')).toBeInTheDocument();
    expect(screen.getByText('+1.500 Δ log-odds')).toBeInTheDocument();
    expect(screen.getByText('-0.700 Δ log-odds')).toBeInTheDocument();
    expect(screen.getByText('+0.014 Δ log-odds')).toBeInTheDocument();
  });

  it('switches to the full waterfall, in the order the API sends, and back', async () => {
    await open();
    expect(screen.getByRole('button', { name: 'Key Drivers (10)' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Full Waterfall (3)' }));
    expect(
      screen.getByRole('heading', { name: 'All Model Feature Contributions (Δ log-odds)' })
    ).toBeInTheDocument();
    expect(names()).toEqual(['Synthetic small', 'Synthetic big', 'Synthetic negative']);
    fireEvent.click(screen.getByRole('button', { name: 'Key Drivers (10)' }));
    expect(names()).toEqual(['Synthetic big', 'Synthetic negative', 'Synthetic small']);
  });

  it('shows the four decomposition values, the invariant and the residual', async () => {
    await open();
    expect(screen.getByText('-1.000')).toBeInTheDocument(); // base value
    expect(screen.getByText('+0.814')).toBeInTheDocument(); // net feature shift
    expect(screen.getByText('-0.186')).toBeInTheDocument(); // final logit
    expect(screen.getByText('70.0 / 100')).toBeInTheDocument();
    expect(
      screen.getByText('Additive Invariant: Σ φᵢ + Base Value = Final Logit')
    ).toBeInTheDocument();
    expect(screen.getByText('Reconstruction residual: 1.00e-9')).toBeInTheDocument();
  });

  it('explains the two colours of the bars', async () => {
    await open();
    expect(screen.getByText('Positive Driver (+Δ log-odds elevates rank)')).toBeInTheDocument();
    expect(screen.getByText('Negative Barrier (-Δ log-odds suppresses rank)')).toBeInTheDocument();
  });

  it('asks again, and shows the loading message, when the planet changes', async () => {
    explainabilityApi.getPlanetExplanation.mockResolvedValueOnce(EXPLANATION);
    const { rerender } = render(<ShapWaterfall planetName="SYN-1 b" />);
    await screen.findByText('Linear SHAP Interpretability Waterfall');
    explainabilityApi.getPlanetExplanation.mockReturnValueOnce(new Promise(() => {}));
    rerender(<ShapWaterfall planetName="SYN-2 b" />);
    expect(await screen.findByText(/Computing exact Linear SHAP/)).toBeInTheDocument();
    expect(explainabilityApi.getPlanetExplanation).toHaveBeenLastCalledWith('SYN-2 b');
  });
});
