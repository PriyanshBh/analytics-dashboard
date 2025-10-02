import { format } from 'date-fns';

export function columnsConfig() {
  return [
    { key: 'userId', label: 'User ID', width: 200 },
    { key: 'page', label: 'Page', width: 240 },
    {
      key: 'timestamp',
      label: 'Timestamp',
      width: 220,
      formatter: (value) => format(new Date(value), 'PPpp')
    },
    { key: 'device', label: 'Device', width: 160 },
    { key: 'status', label: 'Status', width: 140 }
  ];
}

export function getStatusColor(status) {
  switch (status) {
    case 'reviewed':
      return 'bg-success/10 text-success border border-success/40';
    case 'flagged':
      return 'bg-danger/10 text-danger border border-danger/40';
    default:
      return 'bg-slate-700/40 text-slate-200 border border-slate-600/50';
  }
}
