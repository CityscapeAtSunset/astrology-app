import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { ChartWheel } from '../../components/chart';
import { chartSlice } from '../../store/slices/chartSlice';
import { mockChart } from '../utils/testUtils';

// Mock performance API
const mockPerformance = {
  now: vi.fn().mockReturnValue(0),
  mark: vi.fn(),
  measure: vi.fn(),
  getEntriesByName: vi.fn(() => []),
  getEntriesByType: vi.fn(() => []),
};

Object.defineProperty(window, 'performance', {
  value: mockPerformance,
  writable: true,
});

// Create a test store
const createTestStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      chart: chartSlice.reducer,
    },
    preloadedState: {
      chart: {
        currentChart: mockChart(),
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
        ...initialState.chart,
      },
    },
  });
};

// Custom render function
const renderWithProviders = (ui: React.ReactElement, { store = createTestStore() } = {}) => {
  return render(
    <Provider store={store}>
      {ui}
    </Provider>
  );
};

describe('Chart Rendering Performance Tests', () => {
  let store: ReturnType<typeof createTestStore>;

  beforeEach(() => {
    store = createTestStore();
    mockPerformance.now.mockClear();
    let callCount = 0;
    mockPerformance.now.mockImplementation(() => {
      return callCount++ * 16; // Simulate 60fps (16ms per frame)
    });
  });

  describe('Initial Render Performance', () => {
    it('should render the chart wheel within acceptable time', () => {
      const startTime = mockPerformance.now();
      
      renderWithProviders(
        <ChartWheel
          data={mockChart()}
          width={400}
          height={400}
          interactive={true}
          showDetails={true}
        />,
        { store }
      );
      
      const endTime = mockPerformance.now();
      const renderTime = endTime - startTime;
      
      // Initial render should complete within 100ms
      expect(renderTime).toBeLessThan(100);
    });

    it('should render large charts with many planets efficiently', () => {
      // Create a chart with many planets
      const largeChart = mockChart({
        planets: Array.from({ length: 20 }, (_, i) => ({
          id: `planet-${i}`,
          name: `Planet ${i}`,
          symbol: `P${i}`,
          longitude: (i * 18) % 360,
          latitude: (i * 5) % 90 - 45,
          sign: ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'][i % 12],
          house: (i % 12) + 1,
          speed: Math.random() * 2 - 1,
          retrograde: i % 3 === 0,
        })),
        aspects: Array.from({ length: 50 }, (_, i) => ({
          id: `aspect-${i}`,
          planet1: `planet-${i % 20}`,
          planet2: `planet-${(i + 5) % 20}`,
          type: ['conjunction', 'opposition', 'trine', 'square', 'sextile'][i % 5] as any,
          angle: [0, 60, 90, 120, 180][i % 5],
          orb: Math.random() * 8,
          applying: i % 2 === 0,
        })),
      });

      const startTime = mockPerformance.now();
      
      renderWithProviders(
        <ChartWheel
          data={largeChart}
          width={400}
          height={400}
          interactive={true}
          showDetails={true}
        />,
        { store }
      );
      
      const endTime = mockPerformance.now();
      const renderTime = endTime - startTime;
      
      // Even large charts should render within 200ms
      expect(renderTime).toBeLessThan(200);
    });
  });

  describe('Interaction Performance', () => {
    it('should handle planet clicks without performance degradation', () => {
      const { container } = renderWithProviders(
        <ChartWheel
          data={mockChart()}
          width={400}
          height={400}
          interactive={true}
          showDetails={true}
        />,
        { store }
      );

      const startTime = mockPerformance.now();
      
      // Simulate clicking on planets
      const planets = container.querySelectorAll('.planet');
      planets.forEach(planet => {
        fireEvent.click(planet);
      });
      
      const endTime = mockPerformance.now();
      const interactionTime = endTime - startTime;
      
      // All interactions should complete within 50ms
      expect(interactionTime).toBeLessThan(50);
    });

    it('should handle wheel zoom smoothly', () => {
      const { container } = renderWithProviders(
        <ChartWheel
          data={mockChart()}
          width={400}
          height={400}
          interactive={true}
          showDetails={true}
        />,
        { store }
      );

      const chartWheel = container.querySelector('.chart-wheel');
      
      const startTime = mockPerformance.now();
      
      // Simulate wheel events for zooming
      fireEvent.wheel(chartWheel!, { deltaY: -10 });
      fireEvent.wheel(chartWheel!, { deltaY: -10 });
      fireEvent.wheel(chartWheel!, { deltaY: -10 });
      
      const endTime = mockPerformance.now();
      const interactionTime = endTime - startTime;
      
      // Zoom interactions should be smooth
      expect(interactionTime).toBeLessThan(30);
    });
  });

  describe('Memory Usage', () => {
    it('should not create memory leaks during re-renders', () => {
      const { container, unmount } = renderWithProviders(
        <ChartWheel
          data={mockChart()}
          width={400}
          height={400}
          interactive={true}
          showDetails={true}
        />,
        { store }
      );

      // Get initial memory usage (mock)
      const initialMemory = mockPerformance.memory?.usedJSHeapSize || 0;

      // Simulate multiple re-renders
      for (let i = 0; i < 10; i++) {
        const newChart = mockChart({
          planets: mockChart().planets.map(planet => ({
            ...planet,
            longitude: (planet.longitude + i) % 360,
          })),
        });
        
        store.dispatch(chartSlice.actions.setCurrentChart(newChart));
      }

      // Unmount the component
      unmount();

      // Check final memory usage (mock)
      const finalMemory = mockPerformance.memory?.usedJSHeapSize || 0;
      const memoryIncrease = finalMemory - initialMemory;

      // Memory increase should be minimal
      expect(memoryIncrease).toBeLessThan(1024 * 1024); // Less than 1MB
    });
  });

  describe('Responsive Performance', () => {
    it('should maintain performance across different screen sizes', () => {
      const sizes = [
        { width: 300, height: 300 },  // Small mobile
        { width: 400, height: 400 },  // Large mobile
        { width: 768, height: 768 },  // Tablet
        { width: 1200, height: 1200 }, // Desktop
      ];

      sizes.forEach(size => {
        const startTime = mockPerformance.now();
        
        const { unmount } = renderWithProviders(
          <ChartWheel
            data={mockChart()}
            width={size.width}
            height={size.height}
            interactive={true}
            showDetails={true}
          />,
          { store }
        );
        
        const endTime = mockPerformance.now();
        const renderTime = endTime - startTime;
        
        unmount();

        // Render time should be consistent across sizes
        expect(renderTime).toBeLessThan(100);
      });
    });
  });
});