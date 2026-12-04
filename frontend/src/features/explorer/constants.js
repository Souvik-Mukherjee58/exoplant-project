export const MAX_ROWS = 500; // API maximum per request
export const HZ_OPTIONS = ['All', 'Inside HZ', 'Near HZ', 'Outside HZ'];
export const ITEMS_PER_PAGE = 24;

export const normalizeStr = (s) => (s || '').toLowerCase().replace(/[-\s_]+/g, '');
