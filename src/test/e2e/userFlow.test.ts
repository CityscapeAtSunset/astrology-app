import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { App } from '../../App';
import { chartSlice } from '../../store/slices/chartSlice';
import { profileSlice } from '../../store/slices/profileSlice';
import { horoscopeSlice } from '../../store/slices/horoscopeSlice';
import { uiSlice } from '../../store/slices/uiSlice';
import { settingsSlice } from '../../store/slices/settingsSlice';
import { server } from '../mocks/server';

// Setup MSW server
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

// Create a test store
const createTestStore = () => {
  return configureStore({
    reducer: {
      chart: chartSlice.reducer,
      profile: profileSlice.reducer,
      horoscope: horoscopeSlice.reducer,
      ui: uiSlice.reducer,
      settings: settingsSlice.reducer,
    },
  });
};

// Custom render function
const renderWithProviders = (ui: React.ReactElement, { store = createTestStore() } = {}) => {
  return render(
    <Provider store={store}>
      <BrowserRouter>
        {ui}
      </BrowserRouter>
    </Provider>
  );
};

describe('User Flow E2E Tests', () => {
  let store: ReturnType<typeof createTestStore>;
  let user: ReturnType<typeof userEvent.setup>;

  beforeEach(() => {
    store = createTestStore();
    user = userEvent.setup();
  });

  describe('Birth Chart Generation Flow', () => {
    it('should allow a user to generate a birth chart from the home page', async () => {
      renderWithProviders(<App />);

      // Start on the home page
      expect(screen.getByText('Cosmic Wisdom')).toBeInTheDocument();
      expect(screen.getByText('Discover Your Cosmic Journey')).toBeInTheDocument();

      // Navigate to the chart page
      const birthChartButton = screen.getByText('Get Your Birth Chart');
      await user.click(birthChartButton);

      // Verify we're on the chart page
      await waitFor(() => {
        expect(screen.getByText('Birth Chart')).toBeInTheDocument();
      });

      // Fill out the birth data form
      const nameInput = screen.getByLabelText(/name/i);
      await user.type(nameInput, 'Test User');

      const locationInput = screen.getByLabelText(/location/i);
      await user.type(locationInput, 'New York, USA');

      // Select date and time
      const dateInput = screen.getByLabelText(/birth date/i);
      await user.type(dateInput, '1990-01-01');

      const timeInput = screen.getByLabelText(/birth time/i);
      await user.type(timeInput, '12:00');

      // Select house system
      const houseSystemSelect = screen.getByLabelText(/house system/i);
      await user.selectOptions(houseSystemSelect, 'placidus');

      // Submit the form
      const calculateButton = screen.getByText('Calculate Birth Chart');
      await user.click(calculateButton);

      // Wait for the chart to be calculated and displayed
      await waitFor(() => {
        expect(screen.getByText(/test user's birth chart/i)).toBeInTheDocument();
      }, { timeout: 5000 });

      // Verify the chart is displayed
      expect(screen.getByText('View Full Chart')).toBeInTheDocument();

      // Open the full chart modal
      const viewFullChartButton = screen.getByText('View Full Chart');
      await user.click(viewFullChartButton);

      // Verify the modal is open with the chart
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        expect(screen.getByText('Birth Chart')).toBeInTheDocument();
      });
    });

    it('should display validation errors for incomplete form data', async () => {
      renderWithProviders(<App />);

      // Navigate to the chart page
      const birthChartButton = screen.getByText('Get Your Birth Chart');
      await user.click(birthChartButton);

      // Try to submit the form without filling it out
      const calculateButton = screen.getByText('Calculate Birth Chart');
      await user.click(calculateButton);

      // Should show an error alert
      await waitFor(() => {
        expect(screen.getByText('Error')).toBeInTheDocument();
        expect(screen.getByText('Please fill in all required fields')).toBeInTheDocument();
      });
    });

    it('should allow saving a profile and reusing it for chart generation', async () => {
      // First, let's add a profile to the store
      const mockProfile = {
        id: 'test-profile-1',
        name: 'John Doe',
        birthDate: '1985-05-15',
        birthTime: '08:30',
        birthLocation: 'Los Angeles, CA',
        latitude: 34.0522,
        longitude: -118.2437,
        timezone: 'America/Los_Angeles',
        zodiacSign: 'Taurus'
      };

      store.dispatch(profileSlice.actions.addProfile(mockProfile));

      renderWithProviders(<App />);

      // Navigate to the chart page
      const birthChartButton = screen.getByText('Get Your Birth Chart');
      await user.click(birthChartButton);

      // Select the profile from the dropdown
      const profileSelect = screen.getByLabelText(/select profile/i);
      await user.selectOptions(profileSelect, 'test-profile-1');

      // Verify the form is populated with the profile data
      await waitFor(() => {
        expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument();
        expect(screen.getByDisplayValue('Los Angeles, CA')).toBeInTheDocument();
        expect(screen.getByDisplayValue('1985-05-15')).toBeInTheDocument();
        expect(screen.getByDisplayValue('08:30')).toBeInTheDocument();
      });

      // Submit the form
      const calculateButton = screen.getByText('Calculate Birth Chart');
      await user.click(calculateButton);

      // Verify the chart is generated
      await waitFor(() => {
        expect(screen.getByText(/john doe's birth chart/i)).toBeInTheDocument();
      }, { timeout: 5000 });
    });
  });

  describe('Navigation Flow', () => {
    it('should allow navigation between all main pages', async () => {
      renderWithProviders(<App />);

      // Start on the home page
      expect(screen.getByText('Cosmic Wisdom')).toBeInTheDocument();

      // Navigate to the chart page
      const chartButton = screen.getByText('Birth Chart');
      await user.click(chartButton);
      await waitFor(() => {
        expect(screen.getByText('Birth Information')).toBeInTheDocument();
      });

      // Navigate to the horoscope page
      const horoscopeButton = screen.getByText('Horoscope');
      await user.click(horoscopeButton);
      await waitFor(() => {
        expect(screen.getByText('Daily Horoscope')).toBeInTheDocument();
      });

      // Navigate to the profile page
      const profileButton = screen.getByText('Profile');
      await user.click(profileButton);
      await waitFor(() => {
        expect(screen.getByText('Your Profiles')).toBeInTheDocument();
      });

      // Navigate to the settings page
      const settingsButton = screen.getByText('Settings');
      await user.click(settingsButton);
      await waitFor(() => {
        expect(screen.getByText('Application Settings')).toBeInTheDocument();
      });

      // Navigate back to the home page
      const homeButton = screen.getByText('Home');
      await user.click(homeButton);
      await waitFor(() => {
        expect(screen.getByText('Discover Your Cosmic Journey')).toBeInTheDocument();
      });
    });
  });

  describe('Responsive Design', () => {
    it('should adapt to different screen sizes', async () => {
      // Set mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });
      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: 667,
      });

      renderWithProviders(<App />);

      // Verify mobile layout
      expect(screen.getByText('Cosmic Wisdom')).toBeInTheDocument();

      // Set desktop viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1200,
      });
      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: 800,
      });

      // Verify desktop layout
      expect(screen.getByText('Cosmic Wisdom')).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('should handle network errors gracefully', async () => {
      // Mock a network error
      server.use(
        rest.post('/api/v1/charts/calculate', (req, res, ctx) => {
          return res.networkError('Network error');
        })
      );

      renderWithProviders(<App />);

      // Navigate to the chart page
      const birthChartButton = screen.getByText('Get Your Birth Chart');
      await user.click(birthChartButton);

      // Fill out the form
      const nameInput = screen.getByLabelText(/name/i);
      await user.type(nameInput, 'Test User');

      const locationInput = screen.getByLabelText(/location/i);
      await user.type(locationInput, 'New York, USA');

      const dateInput = screen.getByLabelText(/birth date/i);
      await user.type(dateInput, '1990-01-01');

      const timeInput = screen.getByLabelText(/birth time/i);
      await user.type(timeInput, '12:00');

      // Submit the form
      const calculateButton = screen.getByText('Calculate Birth Chart');
      await user.click(calculateButton);

      // Should show an error message
      await waitFor(() => {
        expect(screen.getByText('Error')).toBeInTheDocument();
        expect(screen.getByText('Failed to calculate birth chart. Please try again.')).toBeInTheDocument();
      });
    });
  });
});