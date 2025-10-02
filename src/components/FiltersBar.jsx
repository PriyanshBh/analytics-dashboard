import React from 'react';
import { format } from 'date-fns';
import { useFilters } from '../context/FiltersContext.jsx';

const deviceOptions = [
  { value: 'all', label: 'All devices' },
  { value: 'desktop', label: 'Desktop' },
  { value: 'mobile', label: 'Mobile' },
  { value: 'tablet', label: 'Tablet' }
];

const statusOptions = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'flagged', label: 'Flagged' },
  { value: 'reviewed', label: 'Reviewed' }
];

const platformOptions = [
  { value: 'all', label: 'All platforms' },
  { value: 'web', label: 'Web' },
  { value: 'ios', label: 'iOS' },
  { value: 'android', label: 'Android' }
];

export default function FiltersBar() {
  const { filters, setRange, setPlatform, setDevice, setStatus, setSearch, reset } = useFilters();

  const handleDateChange = (event) => {
    const { name, value } = event.target;
    setRange({ ...filters.range, [name]: value });
  };

  return (
    <section
      className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-4"
      aria-label="Global filters"
    >
      {/* Top row: dates, platform, device */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
        <label className="flex flex-col gap-1 text-sm" htmlFor="start">
          <span className="text-slate-400">Start date</span>
          <input
            id="start"
            type="date"
            name="start"
            value={filters.range.start.slice(0, 10)}
            max={filters.range.end.slice(0, 10)}
            onChange={handleDateChange}
            className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-sm text-slate-100 focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm" htmlFor="end">
          <span className="text-slate-400">End date</span>
          <input
            id="end"
            type="date"
            name="end"
            value={filters.range.end.slice(0, 10)}
            min={filters.range.start.slice(0, 10)}
            onChange={handleDateChange}
            className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-sm text-slate-100 focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm" htmlFor="platform">
          <span className="text-slate-400">Platform</span>
          <select
            id="platform"
            value={filters.platform}
            onChange={(event) => setPlatform(event.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-sm text-slate-100 focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          >
            {platformOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm" htmlFor="device">
          <span className="text-slate-400">Device</span>
          <select
            id="device"
            value={filters.device}
            onChange={(event) => setDevice(event.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-sm text-slate-100 focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          >
            {deviceOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Bottom row: search, status + reset + date info */}
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        {/* Search */}
        <label className="flex w-full flex-col gap-1 text-sm md:max-w-xs" htmlFor="search">
          <span className="text-slate-400">Search (user or page)</span>
          <input
            id="search"
            type="search"
            value={filters.search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search users or pages"
            className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-sm text-slate-100 focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </label>

        {/* Status + Reset + Date info */}
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col">
            <label className="text-sm text-slate-400" htmlFor="status">
              Status
            </label>
            <select
              id="status"
              value={filters.status}
              onChange={(event) => setStatus(event.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-sm text-slate-100 focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Reset button aligned with select */}
          <button
            type="button"
            onClick={reset}
            className="self-end rounded-lg border border-slate-700 bg-slate-800/80 px-4 py-2 text-sm font-medium text-slate-100 transition hover:border-secondary hover:text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
          >
            Reset
          </button>

          {/* Date info aligned baseline */}
          <p className="self-end text-xs text-slate-500" aria-live="polite">
            Showing {format(new Date(filters.range.start), 'MMM d, yyyy')} –{" "}
            {format(new Date(filters.range.end), 'MMM d, yyyy')}
          </p>
        </div>
      </div>
    </section>
  );
}
