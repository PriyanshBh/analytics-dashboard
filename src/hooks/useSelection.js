import { useEffect, useMemo, useState } from 'react';

export function useSelection(rows) {
  const [selectedIds, setSelectedIds] = useState(() => new Set());

  useEffect(() => {
    setSelectedIds((prev) => {
      const existing = new Set();
      rows?.forEach((row) => {
        if (prev.has(row.id)) {
          existing.add(row.id);
        }
      });
      return existing;
    });
  }, [rows?.map((row) => row.id).join('|')]);

  const actions = useMemo(
    () => ({
      toggle: (id) => {
        setSelectedIds((prev) => {
          const next = new Set(prev);
          if (next.has(id)) {
            next.delete(id);
          } else {
            next.add(id);
          }
          return next;
        });
      },
      clear: () => setSelectedIds(new Set()),
      toggleAll: () => {
        setSelectedIds((prev) => {
          if (rows?.length && prev.size === rows.length) {
            return new Set();
          }
          return new Set(rows?.map((row) => row.id));
        });
      }
    }),
    [rows]
  );

  return { selectedIds, ...actions };
}
