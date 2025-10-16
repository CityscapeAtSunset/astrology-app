import { useState, useEffect } from 'react';

/**
 * Utility functions for responsive design and mobile optimization
 */

// Breakpoint values in pixels
export const breakpoints = {
  xs: 0,
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200,
  xxl: 1400,
};

// Get current breakpoint based on window width
export const getCurrentBreakpoint = (width: number): keyof typeof breakpoints => {
  if (width >= breakpoints.xxl) return 'xxl';
  if (width >= breakpoints.xl) return 'xl';
  if (width >= breakpoints.lg) return 'lg';
  if (width >= breakpoints.md) return 'md';
  if (width >= breakpoints.sm) return 'sm';
  return 'xs';
};

// Check if current width matches or exceeds a breakpoint
export const isBreakpointUp = (width: number, breakpoint: keyof typeof breakpoints): boolean => {
  return width >= breakpoints[breakpoint];
};

// Check if current width is below a breakpoint
export const isBreakpointDown = (width: number, breakpoint: keyof typeof breakpoints): boolean => {
  return width < breakpoints[breakpoint];
};

// Check if current width is between two breakpoints
export const isBreakpointBetween = (
  width: number,
  minBreakpoint: keyof typeof breakpoints,
  maxBreakpoint: keyof typeof breakpoints
): boolean => {
  return width >= breakpoints[minBreakpoint] && width < breakpoints[maxBreakpoint];
};

// Get responsive value based on breakpoint
export const getResponsiveValue = <T>(
  breakpoint: keyof typeof breakpoints,
  values: Partial<Record<keyof typeof breakpoints, T>>,
  defaultValue: T
): T => {
  // Find the highest breakpoint that has a value and is less than or equal to the current breakpoint
  const sortedBreakpoints = Object.keys(breakpoints)
    .filter(bp => bp in values)
    .sort((a, b) => breakpoints[a as keyof typeof breakpoints] - breakpoints[b as keyof typeof breakpoints]);
  
  for (let i = sortedBreakpoints.length - 1; i >= 0; i--) {
    const bp = sortedBreakpoints[i] as keyof typeof breakpoints;
    if (breakpoints[bp] <= breakpoints[breakpoint]) {
      return values[bp] as T;
    }
  }
  
  return defaultValue;
};

// Hook to get current window dimensions and breakpoint
export const useResponsive = () => {
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1024,
    height: typeof window !== 'undefined' ? window.innerHeight : 768,
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const breakpoint = getCurrentBreakpoint(windowSize.width);
  const isMobile = isBreakpointDown(windowSize.width, 'md');
  const isTablet = isBreakpointBetween(windowSize.width, 'md', 'lg');
  const isDesktop = isBreakpointUp(windowSize.width, 'lg');

  return {
    windowSize,
    breakpoint,
    isMobile,
    isTablet,
    isDesktop,
  };
};

// Hook to get media query match status
export const useMediaQuery = (query: string): boolean => {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    if (media.matches !== matches) {
      setMatches(media.matches);
    }
    
    const listener = () => setMatches(media.matches);
    media.addEventListener('change', listener);
    
    return () => media.removeEventListener('change', listener);
  }, [matches, query]);

  return matches;
};

// Predefined media query hooks
export const useIsMobile = (): boolean => {
  return useMediaQuery(`(max-width: ${breakpoints.md - 1}px)`);
};

export const useIsTablet = (): boolean => {
  return useMediaQuery(`(min-width: ${breakpoints.md}px) and (max-width: ${breakpoints.lg - 1}px)`);
};

export const useIsDesktop = (): boolean => {
  return useMediaQuery(`(min-width: ${breakpoints.lg}px)`);
};

// Touch device detection
export const useIsTouchDevice = (): boolean => {
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    const checkTouchDevice = () => {
      return (
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        // @ts-ignore - for older browsers
        navigator.msMaxTouchPoints > 0
      );
    };

    setIsTouchDevice(checkTouchDevice());
  }, []);

  return isTouchDevice;
};

// Orientation detection
export const useOrientation = (): 'portrait' | 'landscape' => {
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>(
    typeof window !== 'undefined' && window.innerHeight > window.innerWidth
      ? 'portrait'
      : 'landscape'
  );

  useEffect(() => {
    const handleOrientationChange = () => {
      setOrientation(
        window.innerHeight > window.innerWidth ? 'portrait' : 'landscape'
      );
    };

    window.addEventListener('resize', handleOrientationChange);
    window.addEventListener('orientationchange', handleOrientationChange);

    return () => {
      window.removeEventListener('resize', handleOrientationChange);
      window.removeEventListener('orientationchange', handleOrientationChange);
    };
  }, []);

  return orientation;
};

// Safe area insets for notched devices
export const useSafeAreaInsets = () => {
  const [insets, setInsets] = useState({
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  });

  useEffect(() => {
    const updateInsets = () => {
      const style = getComputedStyle(document.documentElement);
      setInsets({
        top: parseInt(style.getPropertyValue('--safe-area-inset-top') || '0', 10),
        right: parseInt(style.getPropertyValue('--safe-area-inset-right') || '0', 10),
        bottom: parseInt(style.getPropertyValue('--safe-area-inset-bottom') || '0', 10),
        left: parseInt(style.getPropertyValue('--safe-area-inset-left') || '0', 10),
      });
    };

    updateInsets();
    window.addEventListener('resize', updateInsets);
    window.addEventListener('orientationchange', updateInsets);

    return () => {
      window.removeEventListener('resize', updateInsets);
      window.removeEventListener('orientationchange', updateInsets);
    };
  }, []);

  return insets;
};

// Viewport height calculation for mobile browsers (fixes 100vh issues)
export const useViewportHeight = (): number => {
  const [viewportHeight, setViewportHeight] = useState(
    typeof window !== 'undefined' ? window.innerHeight : 768
  );

  useEffect(() => {
    const updateViewportHeight = () => {
      setViewportHeight(window.innerHeight);
    };

    updateViewportHeight();
    window.addEventListener('resize', updateViewportHeight);
    window.addEventListener('orientationchange', updateViewportHeight);

    return () => {
      window.removeEventListener('resize', updateViewportHeight);
      window.removeEventListener('orientationchange', updateViewportHeight);
    };
  }, []);

  return viewportHeight;
};

// CSS custom properties for responsive design
export const setResponsiveCSSVariables = () => {
  const root = document.documentElement;
  
  // Set viewport height as CSS variable
  root.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
  
  // Set current breakpoint as CSS variable
  const currentBreakpoint = getCurrentBreakpoint(window.innerWidth);
  root.style.setProperty('--current-breakpoint', currentBreakpoint);
  
  // Set device type as CSS variable
  const isMobile = isBreakpointDown(window.innerWidth, 'md');
  root.style.setProperty('--device-type', isMobile ? 'mobile' : 'desktop');
  
  // Set touch device as CSS variable
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  root.style.setProperty('--touch-device', isTouchDevice ? 'true' : 'false');
};

// Initialize responsive utilities
export const initResponsiveUtils = () => {
  setResponsiveCSSVariables();
  
  // Update CSS variables on resize
  window.addEventListener('resize', setResponsiveCSSVariables);
  window.addEventListener('orientationchange', setResponsiveCSSVariables);
};