// SYNTHETIC TEST DATA: invented for the page characterization tests. These planets, scores and metrics do not exist
// in any catalogue or model registry; names start with "SYN-" so they cannot be mistaken for real targets.

export const PLANETS = [
  {
    planet_name: 'SYN-1 b',
    hostname: 'SYN-1',
    priority_score: 90,
    priority_rank: 1,
    planet_radius: 1.2,
    orbital_period: 10,
    equilibrium_temperature: 280,
    anomaly_score: 0.1,
    hz_status: 'Inside HZ',
  },
  {
    planet_name: 'SYN-2 b',
    hostname: 'SYN-2',
    priority_score: 70,
    priority_rank: 2,
    planet_radius: 1.7,
    orbital_period: 20,
    equilibrium_temperature: 320,
    anomaly_score: 0.3,
    hz_status: 'Near HZ',
  },
  {
    planet_name: 'SYN-3 b',
    hostname: 'SYN-3',
    priority_score: 50,
    priority_rank: 3,
    planet_radius: 3.0,
    orbital_period: 30,
    equilibrium_temperature: 600,
    anomaly_score: 0.2,
    hz_status: 'Outside HZ',
  },
  {
    planet_name: 'SYN-4 b',
    hostname: 'SYN-4',
    priority_score: 30,
    priority_rank: 4,
    planet_radius: 5.0,
    orbital_period: 40,
    equilibrium_temperature: 900,
    anomaly_score: 0.4,
    hz_status: 'Outside HZ',
  },
  {
    planet_name: 'SYN-5 b',
    hostname: 'SYN-5',
    priority_score: null,
    priority_rank: null,
    planet_radius: 8.0,
    orbital_period: 50,
    equilibrium_temperature: 1200,
    anomaly_score: 0.5,
    hz_status: null,
    exclusion_reason: 'non-transiting',
  },
];

// 30 planets, to cover the 24 per page pagination of the Explorer.
export const MANY_PLANETS = Array.from({ length: 30 }, (_, i) => ({
  planet_name: `SYN-${i + 1} b`,
  hostname: `SYN-${i + 1}`,
  priority_score: 100 - i * 2,
  priority_rank: i + 1,
  planet_radius: 1 + i / 10,
  orbital_period: 10 + i,
  equilibrium_temperature: 300,
  anomaly_score: 0.1,
  hz_status: 'Outside HZ',
}));

// Top targets: the first three form the podium. SYN-2 b is beyond the Kempton size classes (radius > 10).
export const TARGETS = [
  {
    planet_name: 'SYN-1 b',
    hostname: 'SYN-1',
    priority_score: 90,
    priority_rank: 1,
    unobserved_rank: 1,
    planet_radius: 1.2,
    orbital_period: 10,
    distance: 12.5,
    hz_status: 'Inside HZ',
    tsm: 40.04,
    tsm_threshold: 10,
    kempton_size_class: 'Terrestrial',
    percentile_rank_string: 'Top 1% of 100 eligible',
  },
  {
    planet_name: 'SYN-2 b',
    hostname: 'SYN-2',
    priority_score: 80,
    priority_rank: 2,
    unobserved_rank: 2,
    planet_radius: 12,
    orbital_period: 3,
    distance: 20,
    hz_status: 'Outside HZ',
    tsm: 5,
    tsm_threshold: null,
    kempton_size_class: 'Jovian',
    percentile_rank_string: 'Top 2% of 100 eligible',
  },
  {
    planet_name: 'SYN-3 b',
    hostname: 'SYN-3',
    priority_score: 70,
    priority_rank: 3,
    unobserved_rank: 3,
    planet_radius: 2.5,
    orbital_period: 7,
    distance: 30,
    hz_status: 'Near HZ',
    tsm: 4,
    tsm_threshold: 90,
    kempton_size_class: 'Sub-Neptune',
    percentile_rank_string: 'Top 3% of 100 eligible',
  },
  {
    planet_name: 'SYN-4 b',
    hostname: 'SYN-4',
    priority_score: 60,
    priority_rank: 4,
    unobserved_rank: 4,
    planet_radius: 1.1,
    orbital_period: 5,
    distance: 40,
    hz_status: 'Outside HZ',
    tsm: null,
    tsm_threshold: 10,
    kempton_size_class: 'Terrestrial',
    percentile_rank_string: 'Top 4% of 100 eligible',
  },
];

// Labelled targets with out-of-fold ranks (the validation tab).
export const KNOWN_TARGETS = [
  {
    planet_name: 'SYN-8 b',
    hostname: 'SYN-8',
    oof_ml_rank: 7,
    oof_priority_score: 55,
    planet_radius: 2.0,
    orbital_period: 9,
    distance: 15,
    hz_status: 'Near HZ',
    tsm: 50,
    tsm_threshold: 30,
    kempton_size_class: 'Super-Earth',
    percentile_rank_string: 'Top 7% of 100 eligible',
    already_observed_jwst: true,
    is_jwst_target: true,
  },
];

export const REGISTRY_VERSIONS = {
  active_version: 'syn-v2',
  total_versions: 2,
  versions: [
    {
      version: 'syn-v2',
      status: 'production',
      registered_at: '2030-01-02T03:04:05Z',
      ndcg_at_10: 0.5,
      map: 0.25,
      precision_at_10: 0.125,
    },
    {
      version: 'syn-v1',
      status: 'archived',
      registered_at: '2029-01-02T03:04:05Z',
      ndcg_at_10: null,
      map: 0.2,
      precision_at_10: 0.1,
    },
  ],
};

export const REGISTRY_ACTIVE = {
  version: 'syn-v2',
  registered_at: '2030-01-02T03:04:05Z',
  evaluation: { 'ndcg@10': 0.5, map: 0.25, 'precision@10': 0.125 },
  training: { algorithm: 'Synthetic Algorithm', n_features: 5 },
  served_model_features: 7,
};

export const REGISTRY_VALIDATION = {
  valid: true,
  version: 'syn-v2',
  checks: { model: { status: 'OK', expected_sha256: 'abc123' } },
};

export const REGISTRY_COMPARISON = {
  metric_comparison: {
    ndcg_at_10: { 'syn-v2': 0.5, 'syn-v1': 0.4, winner: 'syn-v2', delta: 0.1 },
  },
};

export const LATENCY = {
  engine: 'Synthetic Engine',
  iterations: 25,
  p50_ms: 1.5,
  p95_ms: 2.5,
  p99_ms: 3.5,
  mean_ms: 1.75,
};

// A planet detail record with a measured mass, a transit and a hot temperature (all three follow-up methods).
export const DETAIL = {
  planet_name: 'SYN-1 b',
  hostname: 'SYN-1',
  priority_score: 85.4,
  priority_rank: 5,
  rank_delta: 3,
  planet_radius: 1.63,
  planet_mass: 5.0,
  orbital_period: 384.8,
  equilibrium_temperature: 650,
  distance: 55,
  semi_major_axis: 2,
  stellar_radius: 0.9,
  stellar_effective_temperature: 5600,
  hz_status: 'Inside HZ',
  anomaly_score: 0.18,
  discovery_method: 'Transit',
  is_transiting: true,
  mass_source: 'measured',
  percentile_rank_string: 'Top 5% of 100 eligible',
  priority_components: { a: 1 },
};

export const ANALYTICS = {
  total_planets: 1234,
  hz_distribution: { 'Inside HZ': 12, 'Near HZ': 24, 'Outside HZ': 1000, 'Insufficient data': 198 },
  score_distribution: { min: 1.5, max: 98.5, mean: 40.3, median: 38.5, std: 12.5 },
  priority_histogram: [
    { range: '0-20', count: 10 },
    { range: '20-40', count: 20 },
    { range: '40-60', count: 30 },
    { range: '60-80', count: 20 },
    { range: '80-100', count: 5 },
  ],
  discovery_method_distribution: { Transit: 900, 'Radial Velocity': 200, Microlensing: 30 },
};

export const PCA = {
  planets: ['SYN-1 b', 'SYN-2 b', 'SYN-3 b'],
  pca_x: [0.1, 0.2, 0.3],
  pca_y: [0.4, 0.5, 0.6],
  anomaly_score: [0.1, 0.2, 0.3],
  target_priority_score: [50, 60, 70],
  hz_status: ['Inside HZ', 'Near HZ', 'Outside HZ'],
};

export const BENCHMARK = {
  n_positives: 42,
  selected_production_model: {
    model_name: 'Logistic Regression (Variant A - All Features)',
    mean_ap: 0.5,
    mean_ap_std: 0.25,
    mean_recall50: 0.75,
  },
  leaderboard: [],
};

export const FEATURE_IMPORTANCE = {
  total_features: 21,
  top_features: [
    { feature: 'planet_radius', coefficient: 0.8 },
    { feature: 'distance', coefficient: -0.4 },
  ],
};
