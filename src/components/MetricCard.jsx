import React from 'react';
import clsx from 'clsx';

const colors = {
  primary: 'bg-primary/10 text-primary border-primary/40',
  secondary: 'bg-secondary/10 text-secondary border-secondary/40',
  success: 'bg-success/10 text-success border-success/40',
  neutral: 'bg-slate-700/30 text-slate-100 border-slate-600/50'
};

export default function MetricCard({ label, value, delta, icon, tone = 'neutral' }) {
  return (
    <article
      className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 shadow-lg shadow-slate-900/40"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-400">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
          {delta != null && (
            <span
              className={clsx(
                'mt-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium',
                colors[tone]
              )}
            >
              {delta > 0 ? '+' : ''}
              {delta}% vs last period
            </span>
          )}
        </div>
        {icon && (
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-800/80 text-xl">
            {icon}
          </div>
        )}
      </div>
    </article>
  );
}
