import React from 'react';
import MetricCard from './MetricCard.jsx';

const fallbackMetrics = {
  dau: 0,
  mau: 0,
  totalUsers: 0,
  activeSessions: 0,
  retention: 0,
  churn: 0
};

export default function MetricsGrid({ metrics, isLoading }) {
  const data = metrics || fallbackMetrics;

  return (
    <section aria-label="Usage metrics" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <MetricCard
        label="Daily Active Users"
        value={isLoading ? '—' : data.dau.toLocaleString()}
        delta={isLoading ? null : data.dauDelta}
        tone="primary"
      />
      <MetricCard
        label="Monthly Active Users"
        value={isLoading ? '—' : data.mau.toLocaleString()}
        delta={isLoading ? null : data.mauDelta}
        tone="secondary"
      />
      <MetricCard
        label="Total Users"
        value={isLoading ? '—' : data.totalUsers.toLocaleString()}
        tone="neutral"
      />
      <MetricCard
        label="Active Sessions"
        value={isLoading ? '—' : data.activeSessions.toLocaleString()}
        delta={isLoading ? null : data.sessionDelta}
        tone="success"
      />
      <MetricCard
        label="7-day Retention"
        value={isLoading ? '—' : `${data.retention.toFixed(1)}%`}
        delta={isLoading ? null : data.retentionDelta}
        tone="success"
      />
      <MetricCard
        label="Churn Rate"
        value={isLoading ? '—' : `${data.churn.toFixed(1)}%`}
        delta={isLoading ? null : data.churnDelta}
        tone="danger"
      />
    </section>
  );
}
