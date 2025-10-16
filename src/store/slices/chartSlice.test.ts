import { describe, it, expect } from 'vitest';
import chartReducer, {
  setCurrentChart,
  addChart,
  updateChart,
  removeChart,
  setLoading,
  setError,
  setSelectedHouseSystem,
  updateDisplaySettings,
  clearError,
} from './chartSlice';
import { Chart } from '@/types';

describe('chartSlice', () => {
  const initialState = {
    currentChart: null,
    charts: [],
    isLoading: false,
    error: null,
    selectedHouseSystem: 'placidus',
    displaySettings: {
      showAspects: true,
      showHouses: true,
      showDegrees: true,
      showSymbols: true,
      aspectTypes: ['conjunction', 'opposition', 'trine', 'square', 'sextile'],
    },
  };

  const mockChart: Chart = {
    id: 'test-chart-id',
    type: 'natal',
    date: '1990-01-01',
    time: '12:00',
    location: {
      name: 'New York',
      country: 'United States',
      latitude: 40.7128,
      longitude: -74.0060,
      timezone: 'America/New_York',
    },
    houseSystem: 'placidus',
    planets: [
      {
        id: 'sun',
        name: 'Sun',
        symbol: '☉',
        longitude: 120.5,
        latitude: 0,
        sign: 'Leo',
        house: 5,
        speed: 0.95,
        retrograde: false,
      },
    ],
    houses: [
      {
        id: 1,
        cusp: 10.5,
        sign: 'Aries',
        size: 30,
      },
    ],
    aspects: [
      {
        id: 'sun-moon-trine',
        planet1: 'sun',
        planet2: 'moon',
        type: 'trine',
        angle: 120,
        orb: 5,
        applying: true,
      },
    ],
    angles: [
      {
        id: 'ascendant',
        name: 'Ascendant',
        longitude: 10.5,
        sign: 'Aries',
        house: 1,
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  describe('initial state', () => {
    it('should return the initial state', () => {
      expect(chartReducer(undefined, { type: 'unknown' })).toEqual(initialState);
    });
  });

  describe('setCurrentChart', () => {
    it('should set the current chart', () => {
      const action = setCurrentChart(mockChart);
      const result = chartReducer(initialState, action);
      
      expect(result.currentChart).toEqual(mockChart);
    });
  });

  describe('addChart', () => {
    it('should add a chart to the charts array', () => {
      const action = addChart(mockChart);
      const result = chartReducer(initialState, action);
      
      expect(result.charts).toHaveLength(1);
      expect(result.charts[0]).toEqual(mockChart);
    });
  });

  describe('updateChart', () => {
    it('should update an existing chart', () => {
      const stateWithChart = {
        ...initialState,
        charts: [mockChart],
        currentChart: mockChart,
      };
      
      const updatedChart = {
        ...mockChart,
        date: '1990-01-02',
      };
      
      const action = updateChart(updatedChart);
      const result = chartReducer(stateWithChart, action);
      
      expect(result.charts[0].date).toBe('1990-01-02');
      expect(result.currentChart?.date).toBe('1990-01-02');
    });

    it('should not update if chart does not exist', () => {
      const stateWithChart = {
        ...initialState,
        charts: [mockChart],
      };
      
      const nonExistentChart = {
        ...mockChart,
        id: 'non-existent-id',
      };
      
      const action = updateChart(nonExistentChart);
      const result = chartReducer(stateWithChart, action);
      
      expect(result.charts[0]).toEqual(mockChart);
    });
  });

  describe('removeChart', () => {
    it('should remove a chart from the charts array', () => {
      const stateWithChart = {
        ...initialState,
        charts: [mockChart],
        currentChart: mockChart,
      };
      
      const action = removeChart(mockChart.id);
      const result = chartReducer(stateWithChart, action);
      
      expect(result.charts).toHaveLength(0);
      expect(result.currentChart).toBeNull();
    });

    it('should not remove if chart does not exist', () => {
      const stateWithChart = {
        ...initialState,
        charts: [mockChart],
      };
      
      const action = removeChart('non-existent-id');
      const result = chartReducer(stateWithChart, action);
      
      expect(result.charts).toHaveLength(1);
    });
  });

  describe('setLoading', () => {
    it('should set loading state', () => {
      const action = setLoading(true);
      const result = chartReducer(initialState, action);
      
      expect(result.isLoading).toBe(true);
    });
  });

  describe('setError', () => {
    it('should set error message', () => {
      const errorMessage = 'Test error message';
      const action = setError(errorMessage);
      const result = chartReducer(initialState, action);
      
      expect(result.error).toBe(errorMessage);
    });

    it('should clear error when null is passed', () => {
      const stateWithError = {
        ...initialState,
        error: 'Previous error',
      };
      
      const action = setError(null);
      const result = chartReducer(stateWithError, action);
      
      expect(result.error).toBeNull();
    });
  });

  describe('setSelectedHouseSystem', () => {
    it('should set selected house system', () => {
      const houseSystem = 'koch';
      const action = setSelectedHouseSystem(houseSystem);
      const result = chartReducer(initialState, action);
      
      expect(result.selectedHouseSystem).toBe(houseSystem);
    });
  });

  describe('updateDisplaySettings', () => {
    it('should update display settings', () => {
      const newSettings = {
        showAspects: false,
        showDegrees: false,
      };
      
      const action = updateDisplaySettings(newSettings);
      const result = chartReducer(initialState, action);
      
      expect(result.displaySettings.showAspects).toBe(false);
      expect(result.displaySettings.showDegrees).toBe(false);
      expect(result.displaySettings.showHouses).toBe(true); // Unchanged
      expect(result.displaySettings.showSymbols).toBe(true); // Unchanged
    });
  });

  describe('clearError', () => {
    it('should clear error message', () => {
      const stateWithError = {
        ...initialState,
        error: 'Test error',
      };
      
      const action = clearError();
      const result = chartReducer(stateWithError, action);
      
      expect(result.error).toBeNull();
    });
  });
});