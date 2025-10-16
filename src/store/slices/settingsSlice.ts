import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface SettingsState {
  theme: 'light' | 'dark' | 'auto';
  language: string;
  notifications: {
    horoscope: boolean;
    transits: boolean;
    moonPhases: boolean;
    retrogrades: boolean;
  };
  privacy: {
    shareData: boolean;
    analytics: boolean;
    crashReporting: boolean;
  };
  chartDisplay: {
    showAspects: boolean;
    showHouses: boolean;
    showDegrees: boolean;
    showSymbols: boolean;
    aspectTypes: string[];
  };
  app: {
    autoSave: boolean;
    hapticFeedback: boolean;
    soundEffects: boolean;
    animations: boolean;
  };
}

const initialState: SettingsState = {
  theme: 'auto',
  language: 'en',
  notifications: {
    horoscope: true,
    transits: true,
    moonPhases: true,
    retrogrades: true,
  },
  privacy: {
    shareData: false,
    analytics: false,
    crashReporting: true,
  },
  chartDisplay: {
    showAspects: true,
    showHouses: true,
    showDegrees: true,
    showSymbols: true,
    aspectTypes: ['conjunction', 'opposition', 'trine', 'square', 'sextile'],
  },
  app: {
    autoSave: true,
    hapticFeedback: true,
    soundEffects: true,
    animations: true,
  },
};

export const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<SettingsState['theme']>) => {
      state.theme = action.payload;
    },
    setLanguage: (state, action: PayloadAction<string>) => {
      state.language = action.payload;
    },
    updateNotifications: (state, action: PayloadAction<Partial<SettingsState['notifications']>>) => {
      state.notifications = { ...state.notifications, ...action.payload };
    },
    updatePrivacy: (state, action: PayloadAction<Partial<SettingsState['privacy']>>) => {
      state.privacy = { ...state.privacy, ...action.payload };
    },
    updateChartDisplay: (state, action: PayloadAction<Partial<SettingsState['chartDisplay']>>) => {
      state.chartDisplay = { ...state.chartDisplay, ...action.payload };
    },
    updateAppSettings: (state, action: PayloadAction<Partial<SettingsState['app']>>) => {
      state.app = { ...state.app, ...action.payload };
    },
    resetSettings: () => initialState,
    importSettings: (state, action: PayloadAction<Partial<SettingsState>>) => {
      return { ...initialState, ...action.payload };
    },
  },
});

export const {
  setTheme,
  setLanguage,
  updateNotifications,
  updatePrivacy,
  updateChartDisplay,
  updateAppSettings,
  resetSettings,
  importSettings,
} = settingsSlice.actions;

export default settingsSlice.reducer;