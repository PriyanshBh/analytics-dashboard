import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { FiltersProvider, useFilters } from '../context/FiltersContext.jsx';

describe('Filters context', () => {
  it('updates platform and search filters', () => {
    const wrapper = ({ children }) => <FiltersProvider>{children}</FiltersProvider>;
    const { result } = renderHook(() => useFilters(), { wrapper });

    act(() => {
      result.current.setPlatform('ios');
      result.current.setSearch('checkout');
    });

    expect(result.current.filters.platform).toBe('ios');
    expect(result.current.filters.search).toBe('checkout');
  });
});
