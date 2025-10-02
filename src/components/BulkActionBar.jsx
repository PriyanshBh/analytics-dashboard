import React from 'react';
import clsx from 'clsx';

export default function BulkActionBar({
  selectedCount,
  onClear,
  onMarkReviewed,
  isLoading,
  onSimulateFailureToggle,
  simulateFailure
}) {
  if (!selectedCount) return null;

  return (
    <div
      className="sticky bottom-4 left-0 right-0 z-40 mx-auto flex max-w-5xl flex-col gap-2 rounded-2xl border border-slate-800 bg-slate-900/95 p-4 shadow-2xl shadow-slate-900/80 md:flex-row md:items-center md:justify-between"
      role="status"
      aria-live="assertive"
    >
      <p className="text-sm text-slate-200">
        <strong>{selectedCount}</strong> rows selected
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-xs text-slate-400">
          <input
            type="checkbox"
            checked={simulateFailure}
            onChange={(event) => onSimulateFailureToggle(event.target.checked)}
            className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-secondary focus:ring-secondary"
          />
          Simulate API failure
        </label>
        <button
          type="button"
          onClick={onClear}
          className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-200 transition hover:border-secondary hover:text-secondary focus:outline-none focus:ring-2 focus:ring-secondary"
        >
          Clear selection
        </button>
        <button
          type="button"
          onClick={onMarkReviewed}
          disabled={isLoading}
          className={clsx(
            'rounded-lg bg-secondary px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white transition focus:outline-none focus:ring-2 focus:ring-secondary',
            isLoading && 'cursor-wait opacity-70'
          )}
        >
          {isLoading ? 'Saving…' : 'Mark reviewed'}
        </button>
      </div>
    </div>
  );
}
