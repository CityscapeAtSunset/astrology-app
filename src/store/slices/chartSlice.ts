import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Chart, HouseSystem } from '@/types';

interface ChartState {
  currentChart: Chart | null;
  charts: Chart[];
  isLoading: boolean;
  error: string | null;
  selectedHouseSystem: HouseSystem;
  displaySettings: {
    showAspects: boolean;
    showHouses: boolean;
    showDegrees: boolean;
    showSymbols: boolean;
    aspectTypes: string[];
  };
}

const initialState: ChartState = {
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

export const chartSlice = createSlice({
  name: 'chart',
  initialState,
  reducers: {
    setCurrentChart: (state, action: PayloadAction<Chart>) => {
      state.currentChart = action.payload;
    },
    addChart: (state, action: PayloadAction<Chart>) => {
      state.charts.push(action.payload);
    },
    updateChart: (state, action: PayloadAction<Chart>) => {
      const index = state.charts.findIndex(
        (chart) => chart.id === action.payload.id
      );
      if (index !== -1) {
        state.charts[index] = action.payload;
      }
      if (state.currentChart?.id === action.payload.id) {
        state.currentChart = action.payload;
      }
    },
    removeChart: (state, action: PayloadAction<string>) => {
      state.charts = state.charts.filter((chart) => chart.id !== action.payload);
      if (state.currentChart?.id === action.payload) {
        state.currentChart = null;
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setSelectedHouseSystem: (state, action: PayloadAction<HouseSystem>) => {
      state.selectedHouseSystem = action.payload;
    },
    updateDisplaySettings: (state, action: PayloadAction<Partial<ChartState['displaySettings']>>) => {
      state.displaySettings = { ...state.displaySettings, ...action.payload };
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setCurrentChart,
  addChart,
  updateChart,
  removeChart,
  setLoading,
  setError,
  setSelectedHouseSystem,
  updateDisplaySettings,
  clearError,
} = chartSlice.actions;

export default chartSlice.reducer;