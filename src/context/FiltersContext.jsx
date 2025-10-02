import React, { createContext, useContext, useMemo, useReducer } from 'react';
import { addDays, startOfDay, endOfDay } from 'date-fns';

const FiltersContext = createContext();

const initialState = {
  range: {
    start: startOfDay(addDays(new Date(), -6)).toISOString(),
    end: endOfDay(new Date()).toISOString()
  },
  platform: 'all',
  device: 'all',
  status: 'all',
  search: ''
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_RANGE':
      return { ...state, range: action.payload };
    case 'SET_PLATFORM':
      return { ...state, platform: action.payload };
    case 'SET_DEVICE':
      return { ...state, device: action.payload };
    case 'SET_STATUS':
      return { ...state, status: action.payload };
    case 'SET_SEARCH':
      return { ...state, search: action.payload };
    case 'RESET_FILTERS':
      return initialState;
    default:
      return state;
  }
}

export function FiltersProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const value = useMemo(
    () => ({
      filters: state,
      setRange: (range) => dispatch({ type: 'SET_RANGE', payload: range }),
      setPlatform: (platform) => dispatch({ type: 'SET_PLATFORM', payload: platform }),
      setDevice: (device) => dispatch({ type: 'SET_DEVICE', payload: device }),
      setStatus: (status) => dispatch({ type: 'SET_STATUS', payload: status }),
      setSearch: (value) => dispatch({ type: 'SET_SEARCH', payload: value }),
      reset: () => dispatch({ type: 'RESET_FILTERS' })
    }),
    [state]
  );

  return <FiltersContext.Provider value={value}>{children}</FiltersContext.Provider>;
}

export function useFilters() {
  const ctx = useContext(FiltersContext);
  if (!ctx) {
    throw new Error('useFilters must be used within a FiltersProvider');
  }
  return ctx;
}
