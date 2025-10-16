import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Keyboard } from '@capacitor/keyboard';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Share } from '@capacitor/share';
import { Device } from '@capacitor/device';

/**
 * Utility functions for Android-specific functionality
 */

// Check if running on Android
export const isAndroid = (): boolean => {
  return Capacitor.getPlatform() === 'android';
};

// Check if running on a mobile device
export const isMobile = (): boolean => {
  const platform = Capacitor.getPlatform();
  return platform === 'android' || platform === 'ios';
};

// Configure Android-specific settings
export const configureAndroid = async (): Promise<void> => {
  if (!isAndroid()) return;

  try {
    // Configure status bar for Android
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setBackgroundColor({ color: '#0f0f1e' });

    // Configure keyboard behavior
    await Keyboard.setResizeMode({ mode: 'ionic' });

    console.log('Android configuration completed successfully');
  } catch (error) {
    console.error('Error configuring Android:', error);
  }
};

// Handle Android back button
export const setupBackButtonHandler = (customHandler?: () => boolean): void => {
  if (!isAndroid()) return;

  App.addListener('backButton', async ({ canGoBack }) => {
    // If a custom handler is provided and returns true, don't use default behavior
    if (customHandler && customHandler()) {
      return;
    }

    // Default behavior: exit app if can't go back
    if (!canGoBack) {
      App.exitApp();
    }
  });
};

// Trigger haptic feedback
export const triggerHapticFeedback = async (style: ImpactStyle = ImpactStyle.Medium): Promise<void> => {
  if (!isMobile()) return;

  try {
    await Haptics.impact({ style });
  } catch (error) {
    console.error('Error triggering haptic feedback:', error);
  }
};

// Share content via Android share sheet
export const shareContent = async (
  title: string,
  text: string,
  url?: string
): Promise<void> => {
  if (!isMobile()) {
    // Fallback for web
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch (error) {
        console.error('Error sharing content:', error);
      }
    }
    return;
  }

  try {
    await Share.share({
      title,
      text,
      url: url || window.location.href,
    });
  } catch (error) {
    console.error('Error sharing content:', error);
  }
};

// Get device information
export const getDeviceInfo = async () => {
  if (!isMobile()) {
    return {
      platform: 'web',
      model: 'Unknown',
      osVersion: 'Unknown',
    };
  }

  try {
    const info = await Device.getInfo();
    return {
      platform: info.platform,
      model: info.model,
      osVersion: info.osVersion,
      isVirtual: info.isVirtual,
      manufacturer: info.manufacturer,
    };
  } catch (error) {
    console.error('Error getting device info:', error);
    return {
      platform: 'unknown',
      model: 'Unknown',
      osVersion: 'Unknown',
    };
  }
};

// Handle keyboard events
export const setupKeyboardHandlers = (
  onShow?: (keyboardHeight: number) => void,
  onHide?: () => void
): void => {
  if (!isMobile()) return;

  Keyboard.addListener('keyboardWillShow', (info) => {
    onShow?.(info.keyboardHeight);
  });

  Keyboard.addListener('keyboardWillHide', () => {
    onHide?.();
  });
};

// Check if device has notch
export const hasNotch = async (): Promise<boolean> => {
  if (!isAndroid()) return false;

  try {
    const info = await Device.getInfo();
    // This is a simplified check - in a real app, you might want to
    // check specific device models or use a plugin that detects notches
    return info.model.includes('Pixel') || 
           info.model.includes('Galaxy S') ||
           info.model.includes('OnePlus');
  } catch (error) {
    console.error('Error checking for notch:', error);
    return false;
  }
};

// Get safe area insets for notched devices
export const getSafeAreaInsets = () => {
  const style = getComputedStyle(document.documentElement);
  
  return {
    top: parseInt(style.getPropertyValue('--safe-area-inset-top') || '0', 10),
    right: parseInt(style.getPropertyValue('--safe-area-inset-right') || '0', 10),
    bottom: parseInt(style.getPropertyValue('--safe-area-inset-bottom') || '0', 10),
    left: parseInt(style.getPropertyValue('--safe-area-inset-left') || '0', 10),
  };
};

// Initialize Android-specific features
export const initAndroidFeatures = async (customBackButtonHandler?: () => boolean): Promise<void> => {
  if (!isAndroid()) return;

  try {
    await configureAndroid();
    setupBackButtonHandler(customBackButtonHandler);
    
    // Set CSS variables for safe area
    const insets = getSafeAreaInsets();
    document.documentElement.style.setProperty('--safe-area-inset-top', `${insets.top}px`);
    document.documentElement.style.setProperty('--safe-area-inset-right', `${insets.right}px`);
    document.documentElement.style.setProperty('--safe-area-inset-bottom', `${insets.bottom}px`);
    document.documentElement.style.setProperty('--safe-area-inset-left', `${insets.left}px`);
    
    console.log('Android features initialized successfully');
  } catch (error) {
    console.error('Error initializing Android features:', error);
  }
};