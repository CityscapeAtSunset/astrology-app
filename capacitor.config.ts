import { CapacitorConfig } from '@capacitor/cli';

const isProduction = process.env.NODE_ENV === 'production';

const config: CapacitorConfig = {
  appId: 'com.astrology.app',
  appName: 'Astrology App',
  webDir: 'dist',
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https',
    cleartext: !isProduction,
    allowNavigation: ['https://astrologyapp.com', 'https://api.astrologyapp.com']
  },
  android: {
    webContentsDebuggingEnabled: !isProduction,
    allowMixedContent: !isProduction,
    captureInput: true,
    logLevel: isProduction ? 'ERROR' : 'DEBUG',
    backgroundColor: '#0f0f1e',
    inputType: 'resize',
    // Production-specific settings
    buildOptions: {
      signingType: 'apksigner'
    },
    // Performance optimizations
    loggingBehavior: isProduction ? 'NO_LOGGING' : 'DEBUG'
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: "#0f0f1e",
      androidSplashResourceName: "splash",
      androidScaleType: "CENTER_CROP",
      showSpinner: true,
      spinnerStyle: "large",
      spinnerColor: "#9999FF",
      splashFullScreen: true,
      splashImmersive: true
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#0f0f1e'
    },
    App: {
      appendUserAgent: `AstrologyApp/${process.env.VITE_APP_VERSION || '1.0.0'}`,
      // Security settings for production
      allowCustomText: false
    },
    Keyboard: {
      resize: 'ionic'
    },
    Haptics: {
      enabled: true
    },
    // Production plugins
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert']
    }
  }
};

export default config;