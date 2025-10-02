# Scalable Analytics Dashboard

A production-style analytics dashboard built with React, Vite and Tailwind CSS. The project demonstrates a high-quality frontend architecture with server-side pagination, virtualization, optimistic updates with rollback, accessibility best practices, and comprehensive testing.

## Features

- **Global filters** for date range, platform, device, status, and search text that fan out to metrics, chart, and table queries.
- **Metrics overview** with responsive cards showing DAU, MAU, total users, active sessions, retention and churn deltas.
- **Custom SVG line chart** rendering daily active users over the selected interval with accessible tooltips.
- **Virtualized activity table** (react-window) capable of smoothly scrolling through 50k+ records while keeping selection state and server-side sorting/filtering intact.
- **Bulk review action** with optimistic updates, automatic rollback on failure, and user-visible error messages.
- **CSV export** supporting both filtered and selected rows via a streaming-friendly mock API endpoint.
- **Mock backend** powered by Express that simulates server-side pagination, filtering, sorting and CSV streaming for a 60k row dataset.
- **Caching & revalidation** using React Query to keep data fresh while minimizing requests.
- **Accessibility-first UI** with keyboard-focusable controls, ARIA annotations, adequate color contrast, and screen reader friendly messaging.
- **Testing** with Jest and React Testing Library covering hooks, optimistic update flows, and CSV export wiring.

## Project structure

```
├── index.html                # Vite entry point
├── src/
│   ├── App.jsx               # Root dashboard composition
│   ├── components/           # UI building blocks (filters, chart, table, badges)
│   ├── context/              # Global filter state provider
│   ├── hooks/                # Data fetching + selection helpers
│   ├── utils/                # Formatting and query helpers
│   └── __tests__/            # Jest + RTL tests (unit + integration)
├── server/
│   ├── index.js              # Mock analytics API
│   ├── fixtures/             # Dataset generation script
│   └── utils/                # Filtering, metrics, chart helpers
├── tailwind.config.cjs       # Tailwind setup for utility classes
├── vite.config.js            # Vite dev/build configuration
└── README.md                 # You are here
```

## Architecture & data flow

1. `FiltersProvider` keeps global filter state (date range, platform, device, status, search).
2. Components consume the context and call custom hooks from `useDashboardData.js`.
3. Each hook uses React Query to request data from the mock API with server-friendly parameters and caching/revalidation semantics.
4. The table leverages `react-window` to virtualize 200 row pages while progressively loading new pages as the user scrolls.
5. Selection state is maintained locally through a `useSelection` hook, enabling bulk operations and CSV export across loaded pages.
6. Bulk review uses React Query's mutation lifecycle to optimistically flip statuses, capturing a snapshot for rollback if the API responds with an error.
7. CSV export posts current filters/selection to the server, which streams a CSV response back to the browser for download.

## Setup

> **Note:** The environment used to author this repository does not have internet access, so dependencies could not be installed or commands executed. The instructions below assume a typical local development machine with Node.js 18+.

```bash
# Install dependencies
npm install

# Start mock API + frontend (http://localhost:5173)
npm run dev

# Run unit + integration tests
npm test

# Build for production
npm run build
```

## Design decisions & trade-offs

- **Vite + React Query + Tailwind** were chosen for fast iteration, declarative data hooks and utility-first styling.
- **SVG-based chart** keeps dependencies lightweight while remaining accessible and responsive.
- **Virtualized table** balances server-side pagination with client-side smoothness by caching already fetched pages and rendering placeholders while new pages stream in.
- **Optimistic mutation with rollback** avoids jarring table flicker and ensures the UI reflects the true server state after failures.
- **Mock Express server** mimics production behavior (filtering, sorting, CSV streaming) without requiring external services.
- **Tailwind dark theme** supports high contrast and accessible color palettes out of the box.

## Performance notes

- Virtualization ensures only a small subset of DOM nodes render at a time, even while paging through tens of thousands of records.
- React Query caching avoids redundant fetches when filters oscillate between values.
- Server-side pagination keeps payload sizes manageable and allows the backend to evolve to true databases later.
- CSV streaming prevents large downloads from blocking the main thread and scales to bigger exports.

## Accessibility notes

- All interactive elements include visible focus states and ARIA labels where needed.
- Metric cards use `role="status"` and polite live regions to announce updates.
- Table headers are keyboard focusable for sorting and support column header roles for assistive tech.
- Chart renders semantic `<svg>` elements with `<title>` tooltips for screen readers.
- Bulk action bar is `aria-live="assertive"` so selections and errors announce immediately.

## Testing

- `filters.test.jsx` verifies that the filter context updates derived state correctly.
- `table.integration.test.jsx` mounts the dashboard with mocked endpoints to exercise selection, optimistic updates, rollback messaging, and CSV export wiring.

Run all tests with:

```bash
npm test
```

## CI status

Continuous integration is not configured for this repository. Add your preferred provider (GitHub Actions, CircleCI, etc.) to run `npm run lint` and `npm test` on pull requests.

## Deployment

The Vite build output (`npm run build`) can be hosted on any static host (Vercel, Netlify, S3 + CloudFront). The mock API can run alongside the static site via the provided Express server or be replaced with a real analytics service.

## Future enhancements

- WebSocket push updates for real-time chart/table refreshes.
- Theme toggle (light/dark) persisted per user.
- User detail drawer when selecting a row.
- Background job for server-side generated CSV when selections exceed hundreds of thousands of rows.
