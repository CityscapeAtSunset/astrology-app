import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Horoscope, HoroscopePeriod, HoroscopeCategoryName } from '@/types';

interface HoroscopeState {
  horoscopes: Horoscope[];
  currentHoroscope: Horoscope | null;
  selectedPeriod: HoroscopePeriod;
  selectedCategories: HoroscopeCategoryName[];
  isGenerating: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: HoroscopeState = {
  horoscopes: [],
  currentHoroscope: null,
  selectedPeriod: 'daily',
  selectedCategories: ['love', 'career', 'health', 'finance'],
  isGenerating: false,
  isLoading: false,
  error: null,
};

export const horoscopeSlice = createSlice({
  name: 'horoscope',
  initialState,
  reducers: {
    setHoroscopes: (state, action: PayloadAction<Horoscope[]>) => {
      state.horoscopes = action.payload;
    },
    setCurrentHoroscope: (state, action: PayloadAction<Horoscope | null>) => {
      state.currentHoroscope = action.payload;
    },
    addHoroscope: (state, action: PayloadAction<Horoscope>) => {
      state.horoscopes.push(action.payload);
    },
    updateHoroscope: (state, action: PayloadAction<Horoscope>) => {
      const index = state.horoscopes.findIndex(
        (horoscope) => horoscope.id === action.payload.id
      );
      if (index !== -1) {
        state.horoscopes[index] = action.payload;
      }
      if (state.currentHoroscope?.id === action.payload.id) {
        state.currentHoroscope = action.payload;
      }
    },
    removeHoroscope: (state, action: PayloadAction<string>) => {
      state.horoscopes = state.horoscopes.filter(
        (horoscope) => horoscope.id !== action.payload
      );
      if (state.currentHoroscope?.id === action.payload) {
        state.currentHoroscope = null;
      }
    },
    setSelectedPeriod: (state, action: PayloadAction<HoroscopePeriod>) => {
      state.selectedPeriod = action.payload;
    },
    setSelectedCategories: (state, action: PayloadAction<HoroscopeCategoryName[]>) => {
      state.selectedCategories = action.payload;
    },
    toggleCategory: (state, action: PayloadAction<HoroscopeCategoryName>) => {
      const category = action.payload;
      if (state.selectedCategories.includes(category)) {
        state.selectedCategories = state.selectedCategories.filter(
          (c) => c !== category
        );
      } else {
        state.selectedCategories.push(category);
      }
    },
    setGenerating: (state, action: PayloadAction<boolean>) => {
      state.isGenerating = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setHoroscopes,
  setCurrentHoroscope,
  addHoroscope,
  updateHoroscope,
  removeHoroscope,
  setSelectedPeriod,
  setSelectedCategories,
  toggleCategory,
  setGenerating,
  setLoading,
  setError,
  clearError,
} = horoscopeSlice.actions;

export default horoscopeSlice.reducer;