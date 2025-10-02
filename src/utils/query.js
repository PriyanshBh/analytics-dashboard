import { formatISO } from 'date-fns';

export function stringifyFilters(filters) {
  const params = new URLSearchParams();
  if (filters.range?.start) params.set('startDate', filters.range.start);
  if (filters.range?.end) params.set('endDate', filters.range.end);
  if (filters.platform && filters.platform !== 'all') params.set('platform', filters.platform);
  if (filters.device && filters.device !== 'all') params.set('device', filters.device);
  if (filters.status && filters.status !== 'all') params.set('status', filters.status);
  if (filters.search) params.set('search', filters.search);
  return params.toString();
}

export function formatDateISO(date) {
  return formatISO(date, { representation: 'complete' });
}
