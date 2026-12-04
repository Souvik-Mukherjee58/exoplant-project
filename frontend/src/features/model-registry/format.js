export const ms = (value) => (Number.isFinite(value) ? `${value} ms` : 'Not measured');
export const recorded = (value) => (Number.isFinite(value) ? value.toFixed(4) : 'Not recorded');
export const valueSize = (value) => (Number.isFinite(value) ? 'text-2xl' : 'text-sm');
export const metricNote = (value) =>
  Number.isFinite(value)
    ? 'Mean of 25 host-grouped CV folds; labels not human-verified'
    : 'Not in the registry entry of this build';
