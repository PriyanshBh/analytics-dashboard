import React from 'react';
import clsx from 'clsx';
import { getStatusColor } from '../utils/table.js';

export default function StatusBadge({ status }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold uppercase tracking-wide',
        getStatusColor(status)
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
      {status}
    </span>
  );
}
