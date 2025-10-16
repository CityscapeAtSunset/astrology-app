import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { chartSlice } from './slices/chartSlice';
import { profileSlice } from './slices/profileSlice';
import { horoscopeSlice } from './slices/horoscopeSlice';
import { uiSlice } from './slices/uiSlice';
import { settingsSlice } from './slices/settingsSlice';
import { chartApi } from './api/chartApi';
import { profileApi } from './api/profileApi';
import { horoscopeApi } from './api/horoscopeApi';

export const store = configureStore({
  reducer: {
    chart: chartSlice.reducer,
    profile: profileSlice.reducer,
    horoscope: horoscopeSlice.reducer,
    ui: uiSlice.reducer,
    settings: settingsSlice.reducer,
    [chartApi.reducerPath]: chartApi.reducer,
    [profileApi.reducerPath]: profileApi.reducer,
    [horoscopeApi.reducerPath]: horoscopeApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    })
      .concat(chartApi.middleware)
      .concat(profileApi.middleware)
      .concat(horoscopeApi.middleware),
});

setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export { chartSlice, profileSlice, horoscopeSlice, uiSlice, settingsSlice };
export { chartApi, profileApi, horoscopeApi };