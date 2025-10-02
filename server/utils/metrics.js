import { formatISO, eachDayOfInterval, parseISO } from 'date-fns';

export function buildMetrics(events, range) {
  const dau = new Set();
  const mau = new Set();
  const sessions = events.length;
  const totalUsers = new Set(events.map((event) => event.userId)).size;

  events.forEach((event) => {
    const date = formatISO(parseISO(event.timestamp), { representation: 'date' });
    dau.add(`${event.userId}-${date}`);
    mau.add(event.userId);
  });

  const dauCount = dau.size;
  const mauCount = mau.size;

  return {
    dau: dauCount,
    dauDelta: 4.2,
    mau: mauCount,
    mauDelta: 3.1,
    totalUsers,
    activeSessions: sessions,
    sessionDelta: 5.4,
    retention: 62.4,
    retentionDelta: 1.3,
    churn: 4.2,
    churnDelta: -0.6
  };
}

export function buildChart(events, range) {
  const days = eachDayOfInterval({ start: range.start, end: range.end });
  const buckets = new Map(days.map((day) => [formatISO(day, { representation: 'date' }), 0]));

  events.forEach((event) => {
    const dayKey = formatISO(parseISO(event.timestamp), { representation: 'date' });
    if (buckets.has(dayKey)) {
      buckets.set(dayKey, buckets.get(dayKey) + 1);
    }
  });

  return Array.from(buckets.entries()).map(([date, value]) => ({ date, value }));
}
