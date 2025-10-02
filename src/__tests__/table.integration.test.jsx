import React from 'react';
import { rest } from 'msw';
import { setupServer } from 'msw/node';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import App from '../App.jsx';

let csvRequested = false;

const server = setupServer(
  rest.get('/api/metrics', (_req, res, ctx) =>
    res(
      ctx.json({
        dau: 4200,
        dauDelta: 5,
        mau: 29000,
        mauDelta: 3,
        totalUsers: 58000,
        activeSessions: 9500,
        sessionDelta: 8,
        retention: 62.3,
        retentionDelta: 1.2,
        churn: 4.3,
        churnDelta: -0.5
      })
    )
  ),
  rest.get('/api/chart', (_req, res, ctx) =>
    res(
      ctx.json({
        points: [
          { date: '2024-03-01', value: 4000 },
          { date: '2024-03-02', value: 4200 }
        ]
      })
    )
  ),
  rest.get('/api/events', (req, res, ctx) => {
    const page = Number(req.url.searchParams.get('page') ?? '1');
    const pageSize = Number(req.url.searchParams.get('pageSize') ?? '200');
    const rows = Array.from({ length: pageSize }, (_, index) => ({
      id: `row-${page}-${index}`,
      userId: `user-${index}`,
      page: `/page-${index}`,
      timestamp: new Date('2024-03-01T12:00:00Z').toISOString(),
      device: 'desktop',
      status: 'active'
    }));
    return res(
      ctx.json({
        page,
        pageSize,
        total: 400,
        rows
      })
    );
  }),
  rest.post('/api/events/bulk', async (req, res, ctx) => {
    const body = await req.json();
    if (body.simulateFailure) {
      return res(ctx.status(500), ctx.json({ message: 'Simulated failure' }));
    }
    return res(ctx.json({ success: true }));
  }),
  rest.post('/api/events/export', async (_req, res, ctx) => {
    csvRequested = true;
    return res(ctx.set('Content-Type', 'text/csv'), ctx.body('id,userId\n1,abc'));
  })
);

describe('Dashboard integration', () => {
  beforeAll(() => server.listen());
  afterEach(() => {
    csvRequested = false;
    server.resetHandlers();
  });
  afterAll(() => server.close());

  it('renders metrics and handles optimistic bulk action rollback', async () => {
    global.URL.createObjectURL = jest.fn(() => 'blob:download');
    global.URL.revokeObjectURL = jest.fn();
    const clickMock = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    render(<App />);

    await waitFor(() => expect(screen.getByText(/Daily Active Users/i)).toBeInTheDocument());

    fireEvent.click(screen.getByLabelText(/Select row 1/i));

    await waitFor(() => expect(screen.getByText(/1 rows selected/i)).toBeInTheDocument());

    const toggle = screen.getByLabelText(/Simulate API failure/i);
    fireEvent.click(toggle);
    fireEvent.click(screen.getByText(/Mark reviewed/i));

    await waitFor(() => screen.getByText(/Simulated failure/i));

    const exportButton = screen.getByRole('button', { name: /export/i });
    fireEvent.click(exportButton);

    await waitFor(() => expect(csvRequested).toBe(true));

    clickMock.mockRestore();
  });
});
