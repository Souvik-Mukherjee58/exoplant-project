import { describe, expect, it } from 'vitest';
import {
  deriveWaterfall,
  formatLogOdds,
  logit,
} from '../components/shap-waterfall/deriveWaterfall';

// The pure part of the Linear SHAP waterfall. All numbers are SYNTHETIC: invented, not from any model.
// Floats are compared with toBeCloseTo(x, 9): the sums below are exact only up to rounding of about 1e-16.

describe('logit', () => {
  it.each([
    [1.5, '+1.500'],
    [-0.021, '-0.021'],
    [0, '0.000'],
    [0.0004, '+0.000'], // rounds to zero but keeps the sign of the value
    [-0.0004, '-0.000'],
    [12.34567, '+12.346'],
  ])('shows %s as %s', (value, text) => {
    expect(logit(value)).toBe(text);
  });

  it.each([[null], [undefined], [NaN], [Infinity], ['1.5']])('shows %s as missing', (value) => {
    expect(logit(value)).toBe('—');
  });
});

describe('formatLogOdds', () => {
  it.each([
    [0.014, '+0.014 Δ log-odds'],
    [-0.021, '-0.021 Δ log-odds'],
    [0, '0.000 Δ log-odds'],
    ['0.5', '+0.500 Δ log-odds'], // a numeric string is read as a number
  ])('shows %s as %s', (value, text) => {
    expect(formatLogOdds(value)).toBe(text);
  });

  it.each([[null], [undefined], [NaN]])('shows %s as missing', (value) => {
    expect(formatLogOdds(value)).toBe('—');
  });

  it('never shows a contribution above 0.01 in size as zero', () => {
    [0.0101, -0.0101, 0.014, 0.05, -0.2, 1.5].forEach((value) => {
      expect(formatLogOdds(value)).not.toMatch(/^[+-]?0\.0+ /);
    });
  });
});

const item = (feature, shap, extra = {}) => ({
  feature,
  display_name: feature,
  shap_value: shap,
  abs_importance: Math.abs(shap),
  ...extra,
});

describe('deriveWaterfall: the invariants', () => {
  it('prefers the invariants of the API over the top-level logits', () => {
    const result = deriveWaterfall(
      {
        base_logit: 9,
        final_logit: 9,
        mathematical_invariants: {
          base_margin: -1,
          sum_shap_margin: 0.5,
          predicted_margin: -0.5,
          reconstruction_error: 2e-12,
        },
      },
      'summary'
    );
    expect(result.baseLogit).toBeCloseTo(-1, 9);
    expect(result.sumShap).toBeCloseTo(0.5, 9);
    expect(result.finalLogit).toBeCloseTo(-0.5, 9);
    expect(result.residual).toBeCloseTo(2e-12, 15);
  });

  it('falls back to the top-level logits, and to null for what it does not have', () => {
    const result = deriveWaterfall({ base_logit: -2, final_logit: 1 }, 'summary');
    expect(result.baseLogit).toBe(-2);
    expect(result.finalLogit).toBe(1);
    expect(result.sumShap).toBeNull();
    expect(result.residual).toBeNull();
    const nothing = deriveWaterfall({}, 'summary');
    expect([nothing.baseLogit, nothing.finalLogit, nothing.sumShap, nothing.residual]).toEqual([
      null,
      null,
      null,
      null,
    ]);
  });

  it('keeps a genuine zero instead of falling back', () => {
    const result = deriveWaterfall(
      { base_logit: 5, mathematical_invariants: { base_margin: 0 } },
      'summary'
    );
    expect(result.baseLogit).toBe(0);
  });

  it('takes the score of the model, or else the priority score', () => {
    expect(deriveWaterfall({ priority_score: 70 }, 'summary').convertedPercentile).toBe(70);
    expect(
      deriveWaterfall({ priority_score: 70, ml_priority_score: 61.5 }, 'summary')
        .convertedPercentile
    ).toBe(61.5);
    expect(deriveWaterfall({}, 'summary').convertedPercentile).toBeUndefined();
  });
});

describe('deriveWaterfall: the listed items', () => {
  const explanation = {
    top_positive_drivers: [item('a', 0.3), item('b', 1.2)],
    top_negative_barriers: [item('c', -0.7), item('d', -0.3)],
    full_waterfall: [item('a', 0.3), item('b', 1.2), item('c', -0.7), item('d', -0.3)],
  };
  const features = (list) => list.map((i) => i.feature);

  it('lists drivers and barriers together by importance in the summary view', () => {
    expect(features(deriveWaterfall(explanation, 'summary').displayedItems)).toEqual([
      'b',
      'c',
      'a', // ties keep the order in which the drivers and then the barriers arrived
      'd',
    ]);
  });

  it('lists the full waterfall in the order it arrived in the full view', () => {
    expect(features(deriveWaterfall(explanation, 'full').displayedItems)).toEqual([
      'a',
      'b',
      'c',
      'd',
    ]);
  });

  it('does not change what it was given', () => {
    const before = JSON.stringify(explanation);
    deriveWaterfall(explanation, 'summary');
    deriveWaterfall(explanation, 'full');
    expect(JSON.stringify(explanation)).toBe(before);
  });

  it('lists nothing for an empty explanation', () => {
    expect(deriveWaterfall({}, 'summary').displayedItems).toEqual([]);
    expect(deriveWaterfall({}, 'full').displayedItems).toEqual([]);
  });
});

describe('deriveWaterfall: the longest bar', () => {
  it.each([
    [[item('a', 0.3), item('b', -1.25)], 1.25],
    [[item('a', 0.002)], 0.01], // small contributions are measured against 0.01, not against themselves
    [[], 0.01],
    [[{ feature: 'x' }], 0.01], // a contribution without a value counts as zero
  ])('is the largest size, at least 0.01', (full_waterfall, expected) => {
    expect(deriveWaterfall({ full_waterfall }, 'full').maxAbsShap).toBeCloseTo(expected, 9);
  });
});

describe('deriveWaterfall: base value plus contributions equals the final logit', () => {
  // SYNTHETIC cases. The API sends the invariants; the sum of the full waterfall must meet them.
  it.each([
    [-1.234, [1.5, 0.014, -0.021], 0.259],
    [0.1, [0.2, 0.3], 0.6], // 0.1 + 0.2 + 0.3 is not exactly 0.6 in floating point
    [0, [], 0],
    [2.5, [-0.7, -0.3, -1.1, 0.05], 0.45],
  ])('for a base of %s and contributions %j', (base, shaps, final) => {
    const full_waterfall = shaps.map((value, index) => item(`f${index}`, value));
    const sum = shaps.reduce((total, value) => total + value, 0);
    const result = deriveWaterfall(
      {
        full_waterfall,
        mathematical_invariants: {
          base_margin: base,
          sum_shap_margin: sum,
          predicted_margin: final,
          reconstruction_error: 0,
        },
      },
      'full'
    );
    const listed = result.displayedItems.reduce((total, i) => total + i.shap_value, 0);
    expect(result.baseLogit + listed).toBeCloseTo(result.finalLogit, 9);
    expect(listed).toBeCloseTo(result.sumShap, 9);
  });

  it('leaves the contributions that the summary omits as the difference', () => {
    const all = [
      item('a', 1.2),
      item('b', -0.7),
      item('c', 0.3),
      item('d', -0.05),
      item('e', 0.02),
    ];
    const summary = [all[0], all[1], all[2]];
    const base = -1;
    const sum = all.reduce((total, i) => total + i.shap_value, 0);
    const result = deriveWaterfall(
      {
        full_waterfall: all,
        top_positive_drivers: [all[0], all[2]],
        top_negative_barriers: [all[1]],
        mathematical_invariants: {
          base_margin: base,
          sum_shap_margin: sum,
          predicted_margin: base + sum,
        },
      },
      'summary'
    );
    expect(result.displayedItems.map((i) => i.feature)).toEqual(['a', 'b', 'c']);
    const shown = summary.reduce((total, i) => total + i.shap_value, 0);
    const omitted = all[3].shap_value + all[4].shap_value;
    expect(result.sumShap - shown).toBeCloseTo(omitted, 9);
    expect(result.baseLogit + shown + omitted).toBeCloseTo(result.finalLogit, 9);
  });
});
