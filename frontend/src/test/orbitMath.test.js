import { describe, expect, it } from 'vitest';
import {
  beaconPosition,
  buildClouds,
  buildContinents,
  orbitEllipse,
  projectOnSphere,
  rotatedLongitude,
  withAlpha,
} from '../components/planet-orbit/orbitMath';
import { PLANET_PRESETS } from '../components/planet-orbit/presets';

// The maths behind the decorative planet drawing. All inputs are SYNTHETIC; floats are compared to 6 decimals
// (toBeCloseTo(x, 6) means within 5e-7), far tighter than a pixel and looser than the last bits of Math.sin/cos
// that differ between platforms.
const D = 6;

describe('rotatedLongitude', () => {
  it('shifts a longitude by the rotation, converted to degrees, and recentres it on the observer', () => {
    expect(rotatedLongitude(180, 0)).toBeCloseTo(0, D);
    expect(rotatedLongitude(0, 0)).toBeCloseTo(-180, D);
    expect(rotatedLongitude(180, Math.PI / 2)).toBeCloseTo(90, D);
  });

  it('wraps at 360 degrees: a full turn is the same longitude', () => {
    expect(rotatedLongitude(180, 2 * Math.PI)).toBeCloseTo(0, D);
    expect(rotatedLongitude(540, 0)).toBeCloseTo(0, D);
    expect(rotatedLongitude(359.5, 0)).toBeCloseTo(179.5, D);
  });

  it('today a negative rotation can go below -180 (the remainder keeps its sign); pinned as it is', () => {
    expect(rotatedLongitude(0, -Math.PI / 18)).toBeCloseTo(-190, D);
  });
});

describe('projectOnSphere (orthographic projection)', () => {
  it('puts the sub-observer point at the centre, fully facing us', () => {
    expect(projectOnSphere(0, 0, 100, 100, 50)).toEqual({ x: 100, y: 100, scale: 1 });
  });

  it('moves a point towards the limb with longitude, and shortens it with the cosine', () => {
    const p = projectOnSphere(0, 30, 100, 100, 50);
    expect(p.x).toBeCloseTo(125, D);
    expect(p.y).toBeCloseTo(100, D);
    expect(p.scale).toBeCloseTo(Math.sqrt(3) / 2, D);
  });

  it('moves a point up the screen with latitude (screen y grows downwards)', () => {
    const p = projectOnSphere(30, 0, 100, 100, 50);
    expect(p.x).toBeCloseTo(100, D);
    expect(p.y).toBeCloseTo(75, D);
  });

  it('combines latitude and longitude', () => {
    const p = projectOnSphere(60, 60, 100, 100, 50);
    expect(p.x).toBeCloseTo(100 + 50 * 0.5 * (Math.sqrt(3) / 2), D);
    expect(p.y).toBeCloseTo(100 - 50 * (Math.sqrt(3) / 2), D);
    expect(p.scale).toBeCloseTo(0.5, D);
  });

  it('gives a foreshortening of zero or less to points on the far side, which are not drawn', () => {
    expect(projectOnSphere(0, 91, 0, 0, 50).scale).toBeLessThan(0);
    expect(projectOnSphere(0, 180, 0, 0, 50).scale).toBeCloseTo(-1, D);
    expect(projectOnSphere(0, -135, 0, 0, 50).scale).toBeLessThan(0);
    expect(projectOnSphere(0, 89, 0, 0, 50).scale).toBeGreaterThan(0);
  });
});

describe('the surface features', () => {
  it('builds 8 continents, or 12 wide bands for a banded planet', () => {
    expect(buildContinents(false)).toHaveLength(8);
    expect(buildContinents(true)).toHaveLength(12);
    buildContinents(true).forEach((c) => {
      expect(c.sizeLat).toBe(8);
      expect(c.sizeLon).toBe(180);
    });
  });

  it('places the continents deterministically', () => {
    const [first, second] = buildContinents(false);
    expect(first).toEqual({ lat: -60, lon: 0, sizeLat: 22, sizeLon: 35, wobble: 1.5 });
    expect(second.lat).toBeCloseTo(-45 + Math.sin(1.5) * 15, D);
    expect(second.lon).toBeCloseTo(45, D);
    expect(second.sizeLat).toBe(30);
    expect(second.sizeLon).toBe(47);
    expect(second.wobble).toBeCloseTo(2.3, D);
    expect(buildContinents(false)).toEqual(buildContinents(false));
  });

  it('builds 14 clouds, spread over 420 degrees of longitude', () => {
    const clouds = buildClouds();
    expect(clouds).toHaveLength(14);
    expect(clouds[0]).toEqual({ lat: -60, lon: 0, width: 40, height: 12 });
    expect(clouds[1].lon).toBeCloseTo(30, D);
    expect(clouds[1].lat).toBeCloseTo(-60 + Math.cos(1) * 10, D);
    expect(clouds[1].width).toBe(55);
    expect(clouds[1].height).toBe(18);
    expect(clouds[13].lon).toBeCloseTo(390, D);
  });
});

describe('the orbit ellipse and the transit beacon', () => {
  it('has semi-axes of 1.45 and 0.45 planet radii, tilted by -0.22 rad', () => {
    expect(orbitEllipse(100)).toEqual({ a: 145, b: 45, tilt: -0.22 });
  });

  it('puts the beacon on the tilted major axis at angle zero and on the minor axis a quarter turn later', () => {
    const { a, b, tilt } = orbitEllipse(100);
    const start = beaconPosition(0, 0, a, b, 0, tilt);
    expect(start.x).toBeCloseTo(145 * Math.cos(0.22), D);
    expect(start.y).toBeCloseTo(-145 * Math.sin(0.22), D);
    const quarter = beaconPosition(0, 0, a, b, Math.PI / 2, tilt);
    expect(quarter.x).toBeCloseTo(45 * Math.sin(0.22), D);
    expect(quarter.y).toBeCloseTo(45 * Math.cos(0.22), D);
  });

  it('is offset by the centre', () => {
    const { a, b, tilt } = orbitEllipse(100);
    const at = beaconPosition(10, 20, a, b, 1, tilt);
    const origin = beaconPosition(0, 0, a, b, 1, tilt);
    expect(at.x).toBeCloseTo(origin.x + 10, D);
    expect(at.y).toBeCloseTo(origin.y + 20, D);
  });

  it('draws a circle when both semi-axes are equal, whatever the tilt and the angle', () => {
    [0, 0.7, 2, 4.5].forEach((angle) => {
      const p = beaconPosition(0, 0, 80, 80, angle, -0.22);
      expect(Math.hypot(p.x, p.y)).toBeCloseTo(80, D);
    });
  });
});

describe('withAlpha', () => {
  it('rewrites the alpha of an rgba colour and keeps the rest', () => {
    expect(withAlpha('rgba(56, 189, 248, 0.45)', '0.15')).toBe('rgba(56, 189, 248, 0.15)');
    expect(withAlpha('rgba(1, 2, 3, 1)', '0.3')).toBe('rgba(1, 2, 3, 0.3)');
  });

  it('works for the atmosphere colour of every preset', () => {
    Object.values(PLANET_PRESETS).forEach((p) =>
      expect(withAlpha(p.atmosphereColor, '0.15')).toMatch(/^rgba\(\d+, \d+, \d+, 0\.15\)$/)
    );
  });
});
