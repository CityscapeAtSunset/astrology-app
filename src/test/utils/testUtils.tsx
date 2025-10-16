import { render, RenderOptions } from '@testing-library/react';
import { ReactElement } from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import { ThemeProvider } from '@/components/common';
import { RootState } from '@/store';
import { chartSlice } from '@/store/slices/chartSlice';
import { profileSlice } from '@/store/slices/profileSlice';
import { horoscopeSlice } from '@/store/slices/horoscopeSlice';
import { uiSlice } from '@/store/slices/uiSlice';
import { settingsSlice } from '@/store/slices/settingsSlice';

// Create a test store with default state
const createTestStore = (initialState?: Partial<RootState>) => {
  return configureStore({
    reducer: {
      chart: chartSlice.reducer,
      profile: profileSlice.reducer,
      horoscope: horoscopeSlice.reducer,
      ui: uiSlice.reducer,
      settings: settingsSlice.reducer,
    },
    preloadedState: initialState,
  });
};

// Custom render function that includes providers
const customRender = (
  ui: ReactElement,
  {
    initialState,
    store = createTestStore(initialState),
    ...renderOptions
  }: RenderOptions & {
    initialState?: Partial<RootState>;
    store?: ReturnType<typeof createTestStore>;
  } = {}
) => {
  const Wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    return (
      <Provider store={store}>
        <BrowserRouter>
          <ThemeProvider>
            {children}
          </ThemeProvider>
        </BrowserRouter>
      </Provider>
    );
  };

  return render(ui, { wrapper: Wrapper, ...renderOptions });
};

// Mock data generators
export const mockPlanet = (overrides = {}) => ({
  id: 'sun',
  name: 'Sun',
  symbol: '☉',
  longitude: 120.5,
  latitude: 0,
  sign: 'Leo',
  house: 5,
  speed: 0.95,
  retrograde: false,
  ...overrides,
});

export const mockHouse = (overrides = {}) => ({
  id: 1,
  cusp: 10.5,
  sign: 'Aries',
  size: 30,
  ...overrides,
});

export const mockAspect = (overrides = {}) => ({
  id: 'sun-moon-trine',
  planet1: 'sun',
  planet2: 'moon',
  type: 'trine' as const,
  angle: 120,
  orb: 5,
  applying: true,
  ...overrides,
});

export const mockChart = (overrides = {}) => ({
  id: 'test-chart-id',
  type: 'natal' as const,
  date: '1990-01-01',
  time: '12:00',
  location: {
    name: 'New York',
    country: 'United States',
    latitude: 40.7128,
    longitude: -74.0060,
    timezone: 'America/New_York',
  },
  houseSystem: 'placidus' as const,
  planets: [mockPlanet()],
  houses: [mockHouse()],
  aspects: [mockAspect()],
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
  ...overrides,
});

export const mockProfile = (overrides = {}) => ({
  id: 'test-profile-id',
  name: 'Test User',
  birthDate: '1990-01-01',
  birthTime: '12:00',
  birthLocation: 'New York, United States',
  latitude: 40.7128,
  longitude: -74.0060,
  timezone: 'America/New_York',
  zodiacSign: 'Capricorn',
  ...overrides,
});

// Re-export everything from testing-library
export * from '@testing-library/react';
export { customRender as render };
export { createTestStore };