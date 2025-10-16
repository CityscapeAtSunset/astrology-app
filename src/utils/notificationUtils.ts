import { Capacitor } from '@capacitor/core';
import { isAndroid, isMobile } from './androidUtils';

/**
 * Notification utilities for Android devices
 */

// Notification interface
export interface NotificationData {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  data?: any;
  actions?: NotificationAction[];
  requireInteraction?: boolean;
  silent?: boolean;
  vibrate?: number[];
}

// Notification action interface
export interface NotificationAction {
  action: string;
  title: string;
  icon?: string;
}

// Check if notifications are supported
export const isNotificationSupported = (): boolean => {
  if (isMobile()) {
    return true; // Capacitor handles notifications on mobile
  } else {
    return 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
  }
};

// Request notification permission
export const requestNotificationPermission = async (): Promise<NotificationPermission> => {
  if (isMobile()) {
    // On mobile, permissions are handled by Capacitor plugins
    // This is a simplified implementation
    return 'granted';
  } else {
    return await Notification.requestPermission();
  }
};

// Check current notification permission
export const getNotificationPermission = async (): Promise<NotificationPermission> => {
  if (isMobile()) {
    // On mobile, permissions are handled by Capacitor plugins
    // This is a simplified implementation
    return 'granted';
  } else {
    return Notification.permission;
  }
};

// Show notification
export const showNotification = async (data: NotificationData): Promise<void> => {
  try {
    if (isMobile()) {
      // Use Capacitor notifications on mobile
      await showMobileNotification(data);
    } else {
      // Use Web Notifications on desktop
      await showWebNotification(data);
    }
  } catch (error) {
    console.error('Error showing notification:', error);
  }
};

// Show mobile notification (Capacitor)
const showMobileNotification = async (data: NotificationData): Promise<void> => {
  // This is a simplified implementation
  // In a real app, you would use @capacitor/local-notifications or @capacitor/push-notifications
  console.log('Mobile notification:', data);
  
  // For now, we'll use the web notification API as a fallback
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(data.title, {
      body: data.body,
      icon: data.icon || '/icons/icon-192x192.png',
      badge: data.badge || '/icons/icon-72x72.png',
      tag: data.tag,
      data: data.data,
      requireInteraction: data.requireInteraction,
      silent: data.silent,
      vibrate: data.vibrate
    });
  }
};

// Show web notification
const showWebNotification = async (data: NotificationData): Promise<void> => {
  if ('Notification' in window && Notification.permission === 'granted') {
    const notification = new Notification(data.title, {
      body: data.body,
      icon: data.icon || '/icons/icon-192x192.png',
      badge: data.badge || '/icons/icon-72x72.png',
      tag: data.tag,
      data: data.data,
      requireInteraction: data.requireInteraction,
      silent: data.silent,
      vibrate: data.vibrate
    });

    // Handle notification clicks
    notification.onclick = (event) => {
      event.preventDefault();
      
      // Focus or open the app
      if (window.focus) {
        window.focus();
      } else {
        window.open('/', '_blank');
      }
      
      // Handle actions if provided
      if (data.actions && data.actions.length > 0) {
        // This would need to be implemented based on your specific needs
        console.log('Notification action clicked');
      }
      
      notification.close();
    };

    // Auto-close after 5 seconds if not requiring interaction
    if (!data.requireInteraction) {
      setTimeout(() => {
        notification.close();
      }, 5000);
    }
  }
};

// Schedule notification
export const scheduleNotification = async (
  data: NotificationData,
  delay: number // in milliseconds
): Promise<void> => {
  setTimeout(async () => {
    await showNotification(data);
  }, delay);
};

// Schedule recurring notification
export const scheduleRecurringNotification = async (
  data: NotificationData,
  interval: number // in milliseconds
): Promise<void> => {
  const showRecurring = async () => {
    await showNotification(data);
    setTimeout(showRecurring, interval);
  };
  
  await showRecurring();
};

// Cancel notification by tag
export const cancelNotification = async (tag: string): Promise<void> => {
  if ('serviceWorker' in navigator && 'PushManager' in window) {
    try {
      const registration = await navigator.serviceWorker.ready;
      const notifications = await registration.getNotifications({ tag });
      
      notifications.forEach(notification => {
        notification.close();
      });
    } catch (error) {
      console.error('Error canceling notification:', error);
    }
  }
};

// Clear all notifications
export const clearAllNotifications = async (): Promise<void> => {
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.ready;
      const notifications = await registration.getNotifications();
      
      notifications.forEach(notification => {
        notification.close();
      });
    } catch (error) {
      console.error('Error clearing notifications:', error);
    }
  }
};

// Create astrology-specific notification
export const createAstrologyNotification = (
  type: 'horoscope' | 'transit' | 'retrograde' | 'moon_phase' | 'birth_chart',
  title: string,
  body: string,
  data?: any
): NotificationData => {
  const baseNotification: NotificationData = {
    title,
    body,
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-72x72.png',
    tag: `astrology-${type}`,
    data: { type, ...data },
    vibrate: [200, 100, 200] // Vibration pattern
  };

  switch (type) {
    case 'horoscope':
      return {
        ...baseNotification,
        title: `Daily Horoscope: ${title}`,
        tag: `horoscope-${title.toLowerCase()}`,
        actions: [
          { action: 'view', title: 'View' },
          { action: 'dismiss', title: 'Dismiss' }
        ]
      };
      
    case 'transit':
      return {
        ...baseNotification,
        title: `Planetary Transit: ${title}`,
        tag: `transit-${Date.now()}`,
        requireInteraction: true,
        actions: [
          { action: 'view', title: 'View Details' },
          { action: 'remind', title: 'Remind Later' }
        ]
      };
      
    case 'retrograde':
      return {
        ...baseNotification,
        title: `Retrograde Alert: ${title}`,
        tag: `retrograde-${title.toLowerCase()}`,
        requireInteraction: true,
        vibrate: [300, 200, 300, 200, 300], // More intense vibration
        actions: [
          { action: 'view', title: 'Learn More' },
          { action: 'dismiss', title: 'Dismiss' }
        ]
      };
      
    case 'moon_phase':
      return {
        ...baseNotification,
        title: `Moon Phase: ${title}`,
        tag: `moon-phase-${Date.now()}`,
        silent: true, // Moon phases are less urgent
        actions: [
          { action: 'view', title: 'View' }
        ]
      };
      
    case 'birth_chart':
      return {
        ...baseNotification,
        title: `Birth Chart Ready: ${title}`,
        tag: `birth-chart-${Date.now()}`,
        requireInteraction: true,
        actions: [
          { action: 'view', title: 'View Chart' },
          { action: 'share', title: 'Share' }
        ]
      };
      
    default:
      return baseNotification;
  }
};

// Initialize notification system
export const initNotifications = async (): Promise<void> => {
  if (!isNotificationSupported()) {
    console.warn('Notifications are not supported on this device');
    return;
  }

  try {
    const permission = await requestNotificationPermission();
    
    if (permission === 'granted') {
      console.log('Notification permission granted');
      
      // Set up service worker for notifications if on web
      if (!isMobile() && 'serviceWorker' in navigator) {
        try {
          await navigator.serviceWorker.register('/sw.js');
          console.log('Service worker registered for notifications');
        } catch (error) {
          console.error('Error registering service worker:', error);
        }
      }
    } else {
      console.warn('Notification permission denied');
    }
  } catch (error) {
    console.error('Error initializing notifications:', error);
  }
};

// Get notification settings
export const getNotificationSettings = () => {
  return {
    supported: isNotificationSupported(),
    permission: isMobile() ? 'granted' : Notification.permission,
    features: {
      actions: isAndroid(),
      vibration: isAndroid(),
      sound: isAndroid(),
      badge: true,
      image: true,
      silent: true,
      requireInteraction: true
    }
  };
};