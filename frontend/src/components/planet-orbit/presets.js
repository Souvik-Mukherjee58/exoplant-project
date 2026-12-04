const R_EARTH_PER_R_SUN = 0.009168;

/** Display strings from an API planet; '—' for everything that is missing. */
export function archiveValues(p) {
  const num = (v, digits, unit) => (typeof v === 'number' ? `${v.toFixed(digits)} ${unit}` : '—');
  return {
    radius: num(p?.planet_radius, 2, 'R⊕'),
    teq: num(p?.equilibrium_temperature, 0, 'K'),
    period: num(p?.orbital_period, 1, 'days'),
    transitDepth:
      p?.planet_radius > 0 && p?.stellar_radius > 0
        ? `${(((p.planet_radius * R_EARTH_PER_R_SUN) / p.stellar_radius) ** 2 * 100).toFixed(2)}%`
        : '—',
  };
}

/**
 * Illustration styles. Colours and surfaces are artistic: none of these worlds has been imaged.
 * Physical values are not stored here; they come from the API.
 */
export const PLANET_PRESETS = {
  trappist1e: {
    name: 'TRAPPIST-1 e',
    type: 'Terrestrial size',
    atmosphereColor: 'rgba(56, 189, 248, 0.45)', // Cyan aura
    baseColor: '#0a2342',
    landColor: '#1d5a3a',
    cloudColor: 'rgba(255, 255, 255, 0.65)',
    rings: false,
    banding: false,
    glowHex: '#38bdf8',
  },
  toi700d: {
    name: 'TOI-700 d',
    type: 'Terrestrial size',
    atmosphereColor: 'rgba(16, 185, 129, 0.45)', // Emerald aura
    baseColor: '#083344',
    landColor: '#92400e',
    cloudColor: 'rgba(240, 253, 250, 0.7)',
    rings: false,
    banding: false,
    glowHex: '#10b981',
  },
  k218b: {
    name: 'K2-18 b',
    type: 'Sub-Neptune',
    atmosphereColor: 'rgba(168, 85, 247, 0.55)',
    baseColor: '#1e1b4b',
    landColor: '#312e81',
    cloudColor: 'rgba(216, 180, 254, 0.55)',
    rings: false,
    banding: true,
    glowHex: '#a855f7',
  },
  lhs1140b: {
    name: 'LHS 1140 b',
    type: 'Super-Earth',
    atmosphereColor: 'rgba(56, 189, 248, 0.35)',
    baseColor: '#451a03',
    landColor: '#78350f',
    cloudColor: 'rgba(254, 243, 199, 0.45)',
    rings: false,
    banding: false,
    glowHex: '#f59e0b',
  },
  wasp96b: {
    name: 'WASP-96 b',
    type: 'Hot gas giant',
    atmosphereColor: 'rgba(245, 158, 11, 0.55)',
    baseColor: '#7c2d12',
    landColor: '#b45309',
    cloudColor: 'rgba(254, 215, 170, 0.65)',
    rings: true,
    banding: true,
    glowHex: '#f97316',
  },
};
