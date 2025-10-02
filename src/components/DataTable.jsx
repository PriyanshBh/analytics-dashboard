import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FixedSizeList } from 'react-window';
import clsx from 'clsx';
import { columnsConfig } from '../utils/table.js';
import StatusBadge from './StatusBadge.jsx';
import BulkActionBar from './BulkActionBar.jsx';
import CSVExportButton from './CSVExportButton.jsx';
import { useFilters } from '../context/FiltersContext.jsx';
import { useBulkReviewMutation, useEvents } from '../hooks/useDashboardData.js';
import { useSelection } from '../hooks/useSelection.js';

const ROW_HEIGHT = 56;
const OVERSCAN = 10;
const PAGE_SIZE = 200;

export default function DataTable() {
  const { filters } = useFilters();
  const [sorting, setSorting] = useState({ sortBy: 'timestamp', sortOrder: 'desc' });
  const [pagination, setPagination] = useState({ page: 1, pageSize: PAGE_SIZE });
  const [pages, setPages] = useState(() => new Map());
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const currentPageRef = useRef(1);

  const eventsQuery = useEvents(filters, pagination, sorting);
  const totalRows = eventsQuery.data?.total ?? pagination.pageSize;
  const loadedPages = pages.size;
  const loadedRowsCount = useMemo(
    () => Array.from(pages.values()).reduce((acc, rowsForPage) => acc + rowsForPage.length, 0),
    [pages]
  );

  const selection = useSelection(Array.from(pages.values()).flat());

  useEffect(() => {
    setPages(new Map());
    setErrorMessage(null);
    selection.clear();
    setPagination((prev) => ({ ...prev, page: 1 }));
  }, [filters, sorting.sortBy, sorting.sortOrder]);

  useEffect(() => {
    if (!eventsQuery.data) return;
    setPages((prev) => {
      const next = new Map(prev);
      next.set(eventsQuery.data.page, eventsQuery.data.rows);
      return next;
    });
  }, [eventsQuery.data]);

  const getRow = useCallback(
    (index) => {
      const page = Math.floor(index / pagination.pageSize) + 1;
      const pageRowIndex = index % pagination.pageSize;
      const pageData = pages.get(page);
      return pageData?.[pageRowIndex] ?? null;
    },
    [pages, pagination.pageSize]
  );

  const handleItemsRendered = useCallback(
    ({ visibleStartIndex, visibleStopIndex }) => {
      const startPage = Math.floor(visibleStartIndex / pagination.pageSize) + 1;
      const endPage = Math.floor(visibleStopIndex / pagination.pageSize) + 1;
      const desiredPage = Math.max(startPage, Math.min(endPage, startPage));
      if (desiredPage !== currentPageRef.current) {
        currentPageRef.current = desiredPage;
        setPagination((prev) => (prev.page === desiredPage ? prev : { ...prev, page: desiredPage }));
      }
      const nextPage = Math.min(endPage + 1, Math.ceil(totalRows / pagination.pageSize));
      if (!pages.has(nextPage) && nextPage !== desiredPage && nextPage !== pagination.page) {
        setPagination((prev) => (prev.page === nextPage ? prev : { ...prev, page: nextPage }));
      }
    },
    [pagination.pageSize, pages, totalRows, pagination.page]
  );

  const toggleSort = (columnKey) => {
    setSorting((prev) => {
      if (prev.sortBy === columnKey) {
        return { sortBy: columnKey, sortOrder: prev.sortOrder === 'asc' ? 'desc' : 'asc' };
      }
      return { sortBy: columnKey, sortOrder: 'asc' };
    });
  };

  const bulkMutation = useBulkReviewMutation();

  const handleMarkReviewed = async () => {
    const ids = Array.from(selection.selectedIds);
    if (!ids.length) return;
    setErrorMessage(null);
    try {
      await bulkMutation.mutateAsync({ ids, simulateFailure });
    } catch (error) {
      setErrorMessage(error.message);
    }
  };

  const Row = useCallback(
    ({ index, style }) => {
      const row = getRow(index);
      const columns = columnsConfig();
      const isSelected = row ? selection.selectedIds.has(row.id) : false;
      return (
        <div
          style={style}
          role="row"
          aria-rowindex={index + 2}
          className={clsx(
            'grid grid-cols-[40px_repeat(5,minmax(0,1fr))] border-b border-slate-800 bg-slate-900/40 px-2 text-sm transition hover:bg-slate-800/60',
            isSelected && 'bg-secondary/10'
          )}
        >
          <div className="flex items-center justify-center" role="gridcell">
            <input
              type="checkbox"
              aria-label={`Select row ${index + 1}`}
              checked={isSelected}
              onChange={() => row && selection.toggle(row.id)}
              className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-secondary focus:ring-secondary"
            />
          </div>
          {columns.map((column) => (
            <div key={column.key} className="flex items-center px-2" role="gridcell">
              {row ? (
                column.key === 'status' ? (
                  <StatusBadge status={row.status} />
                ) : column.key === 'timestamp' ? (
                  column.formatter(row[column.key])
                ) : (
                  row[column.key]
                )
              ) : (
                <span className="h-3 w-24 animate-pulse rounded bg-slate-700/60" aria-hidden />
              )}
            </div>
          ))}
        </div>
      );
    },
    [getRow, selection]
  );

  const headerColumns = useMemo(() => columnsConfig(), []);

  return (
    <section className="relative" aria-label="User activity table">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">User activity</h2>
            <p className="text-sm text-slate-400">Server-side pagination with virtualization</p>
          </div>
          <CSVExportButton
            filters={filters}
            selectedIds={selection.selectedIds}
            total={totalRows}
          />
        </div>
        <div role="grid" aria-rowcount={totalRows} className="overflow-hidden rounded-xl border border-slate-800">
          <div
            role="row"
            className="grid grid-cols-[40px_repeat(5,minmax(0,1fr))] bg-slate-900/80 px-2 py-3 text-xs font-semibold uppercase tracking-wide text-slate-400"
          >
            <div className="flex items-center justify-center" role="columnheader">
              <input
                type="checkbox"
                aria-label="Select all rows"
                checked={
                  selection.selectedIds.size > 0 &&
                  selection.selectedIds.size === loadedRowsCount &&
                  loadedRowsCount > 0
                }
                onChange={selection.toggleAll}
                className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-secondary focus:ring-secondary"
              />
            </div>
            {headerColumns.map((column) => (
              <button
                key={column.key}
                type="button"
                role="columnheader"
                onClick={() => toggleSort(column.key)}
                className="flex items-center justify-between gap-2 px-2 text-left text-slate-300 transition hover:text-secondary focus:outline-none focus:text-secondary"
              >
                <span>{column.label}</span>
                {sorting.sortBy === column.key && (
                  <span aria-hidden className="text-xs">
                    {sorting.sortOrder === 'asc' ? '▲' : '▼'}
                  </span>
                )}
              </button>
            ))}
          </div>
          <FixedSizeList
            height={Math.min(480, Math.max(ROW_HEIGHT * 4, ROW_HEIGHT * pagination.pageSize))}
            itemCount={totalRows}
            itemSize={ROW_HEIGHT}
            overscanCount={OVERSCAN}
            onItemsRendered={handleItemsRendered}
            width="100%"
          >
            {Row}
          </FixedSizeList>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <span>
            Loaded pages: {loadedPages} / {Math.ceil(totalRows / pagination.pageSize)}
          </span>
          <span aria-live="polite">
            {eventsQuery.isFetching ? 'Fetching rows…' : `${totalRows.toLocaleString()} records`}
          </span>
        </div>
        {errorMessage && (
          <p role="alert" className="text-sm font-medium text-danger">
            {errorMessage}
          </p>
        )}
      </div>
      <BulkActionBar
        selectedCount={selection.selectedIds.size}
        onClear={selection.clear}
        onMarkReviewed={handleMarkReviewed}
        isLoading={bulkMutation.isLoading}
        onSimulateFailureToggle={setSimulateFailure}
        simulateFailure={simulateFailure}
      />
    </section>
  );
}