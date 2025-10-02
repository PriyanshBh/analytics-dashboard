import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { stringifyFilters } from '../utils/query.js';

// const API = '/api';    //   Use this for running locally 
const API = 'https://analytics-dashboard-sroi.onrender.com/api';   //for Live Demo the Backend is hosted here...


async function fetchJson(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Unexpected error' }));
    throw new Error(error.message || 'Request failed');
  }
  return response.json();
}

export function useMetrics(filters) {
  return useQuery({
    queryKey: ['metrics', filters],
    queryFn: () => fetchJson(`${API}/metrics?${stringifyFilters(filters)}`)
  });
}

export function useChart(filters) {
  return useQuery({
    queryKey: ['chart', filters],
    queryFn: () => fetchJson(`${API}/chart?${stringifyFilters(filters)}`)
  });
}

export function useEvents(filters, pagination, sorting) {
  return useQuery({
    queryKey: ['events', filters, pagination, sorting],
    queryFn: () =>
      fetchJson(
        `${API}/events?${stringifyFilters(filters)}&page=${pagination.page}&pageSize=${pagination.pageSize}&sortBy=${sorting.sortBy}&sortOrder=${sorting.sortOrder}`
      ),
    keepPreviousData: true
  });
}


export function useBulkReviewMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ ids, simulateFailure }) => {
      const response = await fetch(`${API}/events/bulk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids, simulateFailure })
      });
      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || 'Failed to mark rows as reviewed');
      }
      return response.json();
    },
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: ['events'] });
      const previousEvents = queryClient.getQueriesData({ queryKey: ['events'] });
      previousEvents.forEach(([key, data]) => {
        if (!data) return;
        queryClient.setQueryData(key, {
          ...data,
          rows: data.rows.map((row) =>
            payload.ids.includes(row.id) ? { ...row, status: 'reviewed' } : row
          )
        });
      });
      return { previousEvents };
    },
    onError: (_error, _variables, context) => {
      context?.previousEvents?.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['metrics'] });
      queryClient.invalidateQueries({ queryKey: ['chart'] });
    }
  });
}

export async function downloadCsv(params) {
  const response = await fetch(`${API}/events/export`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  if (!response.ok) {
    throw new Error('Failed to export CSV');
  }
  const blob = await response.blob();
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = params.fileName || 'export.csv';
  link.click();
  URL.revokeObjectURL(link.href);
}
