import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ThemeMode, Notification, ModalProps } from '@/types';

interface UIState {
  theme: ThemeMode;
  isOnline: boolean;
  isMenuOpen: boolean;
  activeModal: string | null;
  modalProps: ModalProps | null;
  notifications: Notification[];
  loading: {
    global: boolean;
    charts: boolean;
    profiles: boolean;
    horoscopes: boolean;
  };
  errors: {
    global: string | null;
    charts: string | null;
    profiles: string | null;
    horoscopes: string | null;
  };
  screenSize: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  keyboardOpen: boolean;
}

const initialState: UIState = {
  theme: 'auto',
  isOnline: navigator.onLine,
  isMenuOpen: false,
  activeModal: null,
  modalProps: null,
  notifications: [],
  loading: {
    global: false,
    charts: false,
    profiles: false,
    horoscopes: false,
  },
  errors: {
    global: null,
    charts: null,
    profiles: null,
    horoscopes: null,
  },
  screenSize: 'md',
  keyboardOpen: false,
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<ThemeMode>) => {
      state.theme = action.payload;
    },
    setOnlineStatus: (state, action: PayloadAction<boolean>) => {
      state.isOnline = action.payload;
    },
    setMenuOpen: (state, action: PayloadAction<boolean>) => {
      state.isMenuOpen = action.payload;
    },
    toggleMenu: (state) => {
      state.isMenuOpen = !state.isMenuOpen;
    },
    openModal: (state, action: PayloadAction<{ modalId: string; props?: ModalProps }>) => {
      state.activeModal = action.payload.modalId;
      state.modalProps = action.payload.props || null;
    },
    closeModal: (state) => {
      state.activeModal = null;
      state.modalProps = null;
    },
    addNotification: (state, action: PayloadAction<Omit<Notification, 'id' | 'timestamp' | 'read'>>) => {
      const notification: Notification = {
        ...action.payload,
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        read: false,
      };
      state.notifications.unshift(notification);
    },
    removeNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter(
        (notification) => notification.id !== action.payload
      );
    },
    markNotificationRead: (state, action: PayloadAction<string>) => {
      const notification = state.notifications.find(
        (n) => n.id === action.payload
      );
      if (notification) {
        notification.read = true;
      }
    },
    markAllNotificationsRead: (state) => {
      state.notifications.forEach((notification) => {
        notification.read = true;
      });
    },
    setGlobalLoading: (state, action: PayloadAction<boolean>) => {
      state.loading.global = action.payload;
    },
    setChartsLoading: (state, action: PayloadAction<boolean>) => {
      state.loading.charts = action.payload;
    },
    setProfilesLoading: (state, action: PayloadAction<boolean>) => {
      state.loading.profiles = action.payload;
    },
    setHoroscopesLoading: (state, action: PayloadAction<boolean>) => {
      state.loading.horoscopes = action.payload;
    },
    setGlobalError: (state, action: PayloadAction<string | null>) => {
      state.errors.global = action.payload;
    },
    setChartsError: (state, action: PayloadAction<string | null>) => {
      state.errors.charts = action.payload;
    },
    setProfilesError: (state, action: PayloadAction<string | null>) => {
      state.errors.profiles = action.payload;
    },
    setHoroscopesError: (state, action: PayloadAction<string | null>) => {
      state.errors.horoscopes = action.payload;
    },
    clearAllErrors: (state) => {
      state.errors = {
        global: null,
        charts: null,
        profiles: null,
        horoscopes: null,
      };
    },
    setScreenSize: (state, action: PayloadAction<UIState['screenSize']>) => {
      state.screenSize = action.payload;
    },
    setKeyboardOpen: (state, action: PayloadAction<boolean>) => {
      state.keyboardOpen = action.payload;
    },
  },
});

export const {
  setTheme,
  setOnlineStatus,
  setMenuOpen,
  toggleMenu,
  openModal,
  closeModal,
  addNotification,
  removeNotification,
  markNotificationRead,
  markAllNotificationsRead,
  setGlobalLoading,
  setChartsLoading,
  setProfilesLoading,
  setHoroscopesLoading,
  setGlobalError,
  setChartsError,
  setProfilesError,
  setHoroscopesError,
  clearAllErrors,
  setScreenSize,
  setKeyboardOpen,
} = uiSlice.actions;

export default uiSlice.reducer;