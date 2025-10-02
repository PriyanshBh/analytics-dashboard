import { randomUUID } from 'crypto';

const pages = ['/home', '/pricing', '/dashboard', '/settings', '/checkout', '/blog', '/docs'];
const devices = ['desktop', 'mobile', 'tablet'];
const statuses = ['active', 'flagged', 'reviewed'];
const platforms = ['web', 'ios', 'android'];

function randomChoice(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function randomDateWithin(days) {
  const now = Date.now();
  const past = now - days * 24 * 60 * 60 * 1000;
  return new Date(past + Math.random() * (now - past));
}

export function createDataset(size = 50000) {
  const events = [];
  for (let index = 0; index < size; index += 1) {
    const timestamp = randomDateWithin(90);
    events.push({
      id: randomUUID(),
      userId: `user-${Math.floor(Math.random() * 10000)}`,
      page: randomChoice(pages),
      timestamp: timestamp.toISOString(),
      device: randomChoice(devices),
      platform: randomChoice(platforms),
      status: randomChoice(statuses)
    });
  }
  return events;
}
