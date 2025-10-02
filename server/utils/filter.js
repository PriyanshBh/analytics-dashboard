import { isWithinInterval, parseISO } from 'date-fns';

export function filterEvents(events, query) {
  return events.filter((event) => {
    if (query.platform && query.platform !== 'all' && event.platform !== query.platform) {
      return false;
    }
    if (query.device && query.device !== 'all' && event.device !== query.device) {
      return false;
    }
    if (query.status && query.status !== 'all' && event.status !== query.status) {
      return false;
    }
    if (query.search) {
      const term = query.search.toLowerCase();
      if (!event.userId.toLowerCase().includes(term) && !event.page.toLowerCase().includes(term)) {
        return false;
      }
    }
    if (query.startDate || query.endDate) {
      const start = query.startDate ? parseISO(query.startDate) : new Date('1970-01-01T00:00:00Z');
      const end = query.endDate ? parseISO(query.endDate) : new Date();
      const timestamp = parseISO(event.timestamp);
      if (!isWithinInterval(timestamp, { start, end })) {
        return false;
      }
    }
    return true;
  });
}

export function sortEvents(events, sortBy = 'timestamp', sortOrder = 'desc') {
  const sorted = [...events];
  sorted.sort((a, b) => {
    const left = a[sortBy];
    const right = b[sortBy];
    if (left === right) return 0;
    if (sortOrder === 'asc') {
      return left > right ? 1 : -1;
    }
    return left < right ? 1 : -1;
  });
  return sorted;
}

export function paginateEvents(events, page = 1, pageSize = 200) {
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  return events.slice(start, end);
}