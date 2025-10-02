import React from 'react';
import { FiltersProvider } from './context/FiltersContext.jsx';
import FiltersBar from './components/FiltersBar.jsx';
import MetricsGrid from './components/MetricsGrid.jsx';
import ActivityChart from './components/ActivityChart.jsx';
import DataTable from './components/DataTable.jsx';
import { useChart, useMetrics } from './hooks/useDashboardData.js';
import { useFilters } from './context/FiltersContext.jsx';

function DashboardContent() {
  const { filters } = useFilters();
  const metricsQuery = useMetrics(filters);
  const chartQuery = useChart(filters);

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-6 p-4 pb-32 sm:p-8" aria-label="Analytics dashboard">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Engagement overview</h1>
        <p className="text-sm text-slate-400">
          Monitor key growth and engagement metrics with responsive filters and virtualized tables.
        </p>
      </header>
      <FiltersBar />
      <MetricsGrid metrics={metricsQuery.data} isLoading={metricsQuery.isLoading} />
      <ActivityChart data={chartQuery.data?.points} isLoading={chartQuery.isLoading} />
      <DataTable />
    </main>
  );
}

export default function App() {
  return (
    <FiltersProvider>
      <DashboardContent />
    </FiltersProvider>
  );
}
