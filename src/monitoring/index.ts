/**
 * Monitoring and Error Tracking Configuration
 * 
 * This module sets up error tracking, performance monitoring,
 * and analytics for the Astrology application.
 */

import * as Sentry from '@sentry/react';
import { BrowserTracing } from '@sentry/tracing';
import { Integrations } from '@sentry/tracing';

// Environment detection
const isDevelopment = import.meta.env.DEV;
const isProduction = import.meta.env.PROD;
const dsn = import.meta.env.VITE_SENTRY_DSN;

// Initialize Sentry for error tracking
export const initErrorTracking = () => {
  if (!dsn) {
    console.warn('Sentry DSN not found. Error tracking disabled.');
    return;
  }

  Sentry.init({
    dsn,
    environment: import.meta.env.MODE,
    integrations: [
      new BrowserTracing({
        tracingOrigins: [
          'localhost',
          'https://astrologyapp.com',
          'https://api.astrologyapp.com',
          /^\//,
        ],
      }),
      new Integrations.Breadcrumbs({
        console: !isProduction,
        dom: true,
        fetch: true,
        history: true,
        sentry: true,
        xhr: true,
      }),
    ],
    tracesSampleRate: isProduction ? 0.1 : 1.0,
    beforeSend(event) {
      // Filter out certain errors in development
      if (isDevelopment) {
        return event;
      }
      
      // Filter out noisy errors
      if (event.exception) {
        const error = event.exception.values?.[0];
        if (error?.value?.includes('Network request failed')) {
          return null;
        }
      }
      
      return event;
    },
    ignoreErrors: [
      // Random plugins/extensions
      'top.GLOBALS',
      // Facebook borked
      'fb_xd_fragment',
    ],
    denyUrls: [
      // Facebook flakiness
      /graph\.facebook\.com/i,
      // Chrome extensions
      /extensions\//i,
      /^chrome:\/\//i,
      // Other plugins
      /127\.0\.0\.1:4001\/isrunning/i,
    ],
    debug: isDevelopment,
  });
};

// Performance monitoring
export const initPerformanceMonitoring = () => {
  if (!dsn) {
    return;
  }

  // Track component rendering performance
  const trackComponentRender = (componentName: string) => {
    const start = performance.now();
    return () => {
      const end = performance.now();
      const duration = end - start;
      
      if (duration > 100) { // Only log slow renders
        console.warn(`Slow render detected: ${componentName} took ${duration.toFixed(2)}ms`);
        
        // Send to Sentry in production
        if (isProduction) {
          Sentry.addBreadcrumb({
            message: `Slow component render`,
            category: 'performance',
            level: 'warning',
            data: {
              component: componentName,
              duration,
            },
          });
        }
      }
    };
  };

  // Track API response times
  const trackApiResponse = (url: string, method: string, duration: number) => {
    if (duration > 2000) { // Only log slow API calls
      console.warn(`Slow API call: ${method} ${url} took ${duration.toFixed(2)}ms`);
      
      if (isProduction) {
        Sentry.addBreadcrumb({
          message: `Slow API response`,
          category: 'performance',
          level: 'warning',
          data: {
            url,
            method,
            duration,
          },
        });
      }
    }
  };

  return { trackComponentRender, trackApiResponse };
};

// Analytics configuration
export const initAnalytics = () => {
  // Google Analytics 4
  if (import.meta.env.VITE_ENABLE_ANALYTICS === 'true' && typeof gtag !== 'undefined') {
    // Track page views
    const trackPageView = (path: string) => {
      gtag('config', 'GA_MEASUREMENT_ID', {
        page_path: path,
      });
    };

    // Track custom events
    const trackEvent = (eventName: string, parameters?: Record<string, any>) => {
      gtag('event', eventName, parameters);
    };

    // Track user interactions
    const trackInteraction = (action: string, category: string, label?: string, value?: number) => {
      gtag('event', action, {
        event_category: category,
        event_label: label,
        value: value,
      });
    };

    return { trackPageView, trackEvent, trackInteraction };
  }

  // Mock functions if analytics is disabled
  return {
    trackPageView: () => {},
    trackEvent: () => {},
    trackInteraction: () => {},
  };
};

// Error boundary component
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ComponentType<{ error: Error }> },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    
    // Send to Sentry
    if (dsn) {
      Sentry.captureException(error, {
        contexts: {
          react: {
            componentStack: errorInfo.componentStack,
          },
        },
      });
    }
    
    // Track error in analytics
    const analytics = initAnalytics();
    analytics.trackEvent('error_boundary_triggered', {
      error_message: error.message,
      error_stack: error.stack?.substring(0, 500), // Limit stack trace length
    });
  }

  render() {
    if (this.state.hasError) {
      const FallbackComponent = this.props.fallback || DefaultErrorFallback;
      return <FallbackComponent error={this.state.error!} />;
    }

    return this.props.children;
  }
}

// Default error fallback component
const DefaultErrorFallback: React.FC<{ error: Error }> = ({ error }) => (
  <div style={{ padding: '20px', textAlign: 'center' }}>
    <h2>Something went wrong</h2>
    <p>We're sorry, but something unexpected happened.</p>
    {isDevelopment && (
      <details style={{ whiteSpace: 'pre-wrap', textAlign: 'left' }}>
        <summary>Error details</summary>
        <p>{error.toString()}</p>
        <p>{error.stack}</p>
      </details>
    )}
    <button onClick={() => window.location.reload()}>
      Reload the page
    </button>
  </div>
);

// Logger utility
export const logger = {
  info: (message: string, data?: any) => {
    console.log(`[INFO] ${message}`, data);
    
    if (isProduction && dsn) {
      Sentry.addBreadcrumb({
        message,
        level: 'info',
        data,
      });
    }
  },
  
  warn: (message: string, data?: any) => {
    console.warn(`[WARN] ${message}`, data);
    
    if (isProduction && dsn) {
      Sentry.addBreadcrumb({
        message,
        level: 'warning',
        data,
      });
    }
  },
  
  error: (message: string, error?: Error | any) => {
    console.error(`[ERROR] ${message}`, error);
    
    if (isProduction && dsn) {
      if (error instanceof Error) {
        Sentry.captureException(error);
      } else {
        Sentry.captureMessage(message, 'error');
      }
    }
  },
  
  debug: (message: string, data?: any) => {
    if (isDevelopment) {
      console.log(`[DEBUG] ${message}`, data);
    }
  },
};

// Performance utilities
export const performance = {
  measureFunction: <T extends (...args: any[]) => any>(
    fn: T,
    name: string
  ): T => {
    return ((...args: any[]) => {
      const start = performance.now();
      const result = fn(...args);
      const end = performance.now();
      
      const duration = end - start;
      logger.debug(`${name} took ${duration.toFixed(2)}ms`);
      
      // Track slow functions
      if (duration > 100) {
        logger.warn(`Slow function detected: ${name}`, { duration });
      }
      
      return result;
    }) as T;
  },
  
  measureAsyncFunction: <T extends (...args: any[]) => Promise<any>>(
    fn: T,
    name: string
  ): T => {
    return (async (...args: any[]) => {
      const start = performance.now();
      const result = await fn(...args);
      const end = performance.now();
      
      const duration = end - start;
      logger.debug(`${name} took ${duration.toFixed(2)}ms`);
      
      // Track slow functions
      if (duration > 100) {
        logger.warn(`Slow async function detected: ${name}`, { duration });
      }
      
      return result;
    }) as T;
  },
};

// Initialize monitoring
export const initMonitoring = () => {
  initErrorTracking();
  const perf = initPerformanceMonitoring();
  const analytics = initAnalytics();
  
  logger.info('Monitoring initialized', {
    environment: import.meta.env.MODE,
    sentryEnabled: !!dsn,
    analyticsEnabled: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
  });
  
  return { performance: perf, analytics };
};

// Export monitoring utilities
export default {
  initMonitoring,
  initErrorTracking,
  initPerformanceMonitoring,
  initAnalytics,
  ErrorBoundary,
  logger,
  performance,
};