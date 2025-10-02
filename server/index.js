import express from 'express';
import cors from 'cors';
import { parseISO } from 'date-fns';
import { createDataset } from './fixtures/generate.js';
import { filterEvents, paginateEvents, sortEvents } from './utils/filter.js';
import { buildChart, buildMetrics } from './utils/metrics.js';

const PORT = process.env.PORT || 4000;
const app = express();
app.use(cors());
app.use(express.json());

const DATASET = createDataset(60000);

function parseRange(query) {
  return {
    start: query.startDate ? parseISO(query.startDate) : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    end: query.endDate ? parseISO(query.endDate) : new Date()
  };
}

app.get('/api/metrics', (req, res) => {
  const filtered = filterEvents(DATASET, req.query);
  const range = parseRange(req.query);
  return res.json(buildMetrics(filtered, range));
});

app.get('/api/chart', (req, res) => {
  const filtered = filterEvents(DATASET, req.query);
  const range = parseRange(req.query);
  const points = buildChart(filtered, range);
  return res.json({ points });
});

app.get('/api/events', (req, res) => {
  const page = Number(req.query.page) || 1;
  const pageSize = Number(req.query.pageSize) || 200;
  const sortBy = req.query.sortBy || 'timestamp';
  const sortOrder = req.query.sortOrder || 'desc';
  const filtered = filterEvents(DATASET, req.query);
  const sorted = sortEvents(filtered, sortBy, sortOrder);
  const pageRows = paginateEvents(sorted, page, pageSize);
  return res.json({
    page,
    pageSize,
    total: filtered.length,
    rows: pageRows
  });
});

app.post('/api/events/bulk', (req, res) => {
  const { ids = [], simulateFailure } = req.body || {};
  if (simulateFailure) {
    return res.status(500).json({ message: 'Simulated failure. Changes rolled back.' });
  }
  DATASET.forEach((event) => {
    if (ids.includes(event.id)) {
      // eslint-disable-next-line no-param-reassign
      event.status = 'reviewed';
    }
  });
  return res.json({ success: true, updated: ids.length });
});

app.post('/api/events/export', (req, res) => {
  const { filters = {}, selectedIds = [] } = req.body || {};
  const filtered = filterEvents(DATASET, filters);
  const scoped = selectedIds.length
    ? filtered.filter((event) => selectedIds.includes(event.id))
    : filtered;
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Transfer-Encoding', 'chunked');
  res.write('id,userId,page,timestamp,device,status\n');
  scoped.forEach((event) => {
    res.write(
      `${event.id},${event.userId},${event.page},${event.timestamp},${event.device},${event.status}\n`
    );
  });
  res.end();
});

app.listen(PORT, () => {
  console.log(`Mock analytics server listening on http://localhost:${PORT}`);
});
