import React, { useState } from 'react';
import { downloadCsv } from '../hooks/useDashboardData.js';

export default function CSVExportButton({ filters, selectedIds, total }) {
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState(null);

  const handleExport = async () => {
    setIsExporting(true);
    setError(null);
    try {
      await downloadCsv({ filters, selectedIds: [...selectedIds], fileName: 'events-export.csv' });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleExport}
        disabled={isExporting}
        className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800/80 px-4 py-2 text-sm font-medium text-slate-100 transition hover:border-secondary hover:text-secondary focus:outline-none focus:ring-2 focus:ring-secondary disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isExporting ? 'Preparing CSV…' : selectedIds.size ? 'Download selected {CSV}' : `Download ${total} rows {CSV}`}
      </button>
      {error && (
        <p className="text-xs text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
