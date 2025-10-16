import { useState, useRef, useEffect } from 'react';
import { isAndroid, isMobile, triggerHapticFeedback } from './androidUtils';

/**
 * Touch gesture utilities for mobile optimization
 */

// Touch point interface
interface TouchPoint {
  x: number;
  y: number;
  time: number;
}

// Swipe direction enum
export enum SwipeDirection {
  UP = 'up',
  DOWN = 'down',
  LEFT = 'left',
  RIGHT = 'right',
  NONE = 'none'
}

// Gesture configuration
interface GestureConfig {
  minSwipeDistance: number;
  maxSwipeTime: number;
  tapTimeout: number;
  doubleTapTimeout: number;
  longPressTimeout: number;
  pinchThreshold: number;
}

// Default configuration for mobile devices
const defaultConfig: GestureConfig = {
  minSwipeDistance: isAndroid() ? 50 : 30, // Android requires longer swipes
  maxSwipeTime: 300,
  tapTimeout: 200,
  doubleTapTimeout: 300,
  longPressTimeout: 500,
  pinchThreshold: 20
};

// Custom hook for swipe gestures
export const useSwipeGestures = (
  onSwipeLeft?: () => void,
  onSwipeRight?: () => void,
  onSwipeUp?: () => void,
  onSwipeDown?: () => void,
  config: Partial<GestureConfig> = {}
) => {
  const touchStart = useRef<TouchPoint | null>(null);
  const touchEnd = useRef<TouchPoint | null>(null);
  const gestureConfig = { ...defaultConfig, ...config };

  const minSwipeDistance = gestureConfig.minSwipeDistance;
  const maxSwipeTime = gestureConfig.maxSwipeTime;

  const onTouchStart = (e: React.TouchEvent) => {
    touchEnd.current = null;
    touchStart.current = {
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
      time: Date.now()
    };
  };

  const onTouchMove = (e: React.TouchEvent) => {
    touchEnd.current = {
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
      time: Date.now()
    };
  };

  const onTouchEnd = () => {
    if (!touchStart.current || !touchEnd.current) return;

    const deltaX = touchEnd.current.x - touchStart.current.x;
    const deltaY = touchEnd.current.y - touchStart.current.y;
    const deltaTime = touchEnd.current.time - touchStart.current.time;

    // Check if it's a valid swipe
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minSwipeDistance && deltaTime < maxSwipeTime) {
      // Horizontal swipe
      if (deltaX > 0) {
        onSwipeRight?.();
        triggerHapticFeedback();
      } else {
        onSwipeLeft?.();
        triggerHapticFeedback();
      }
    } else if (Math.abs(deltaY) > minSwipeDistance && deltaTime < maxSwipeTime) {
      // Vertical swipe
      if (deltaY > 0) {
        onSwipeDown?.();
        triggerHapticFeedback();
      } else {
        onSwipeUp?.();
        triggerHapticFeedback();
      }
    }
  };

  return {
    onTouchStart,
    onTouchMove,
    onTouchEnd
  };
};

// Custom hook for tap gestures
export const useTapGestures = (
  onTap?: () => void,
  onDoubleTap?: () => void,
  onLongPress?: () => void,
  config: Partial<GestureConfig> = {}
) => {
  const [tapCount, setTapCount] = useState(0);
  const [isLongPress, setIsLongPress] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const gestureConfig = { ...defaultConfig, ...config };

  const handleTouchStart = (e: React.TouchEvent) => {
    // Start long press timer
    longPressTimerRef.current = setTimeout(() => {
      setIsLongPress(true);
      onLongPress?.();
      triggerHapticFeedback();
    }, gestureConfig.longPressTimeout);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    // Clear long press timer
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
    }

    // If it was a long press, don't handle as tap
    if (isLongPress) {
      setIsLongPress(false);
      return;
    }

    // Handle tap/double tap
    setTapCount(prev => prev + 1);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      if (tapCount === 0) {
        // First tap
        setTapCount(1);
        timerRef.current = setTimeout(() => {
          // Single tap
          onTap?.();
          triggerHapticFeedback();
          setTapCount(0);
        }, gestureConfig.doubleTapTimeout);
      } else if (tapCount === 1) {
        // Double tap
        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }
        onDoubleTap?.();
        triggerHapticFeedback();
        setTapCount(0);
      }
    }, gestureConfig.tapTimeout);
  };

  return {
    onTouchStart: handleTouchStart,
    onTouchEnd: handleTouchEnd
  };
};

// Custom hook for pinch gestures
export const usePinchGesture = (
  onPinchIn?: (scale: number) => void,
  onPinchOut?: (scale: number) => void,
  config: Partial<GestureConfig> = {}
) => {
  const [isPinching, setIsPinching] = useState(false);
  const [initialDistance, setInitialDistance] = useState(0);
  const [currentScale, setCurrentScale] = useState(1);
  const gestureConfig = { ...defaultConfig, ...config };

  const getDistance = (touch1: React.Touch, touch2: React.Touch): number => {
    const dx = touch1.clientX - touch2.clientX;
    const dy = touch1.clientY - touch2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.targetTouches.length === 2) {
      setIsPinching(true);
      setInitialDistance(getDistance(e.targetTouches[0], e.targetTouches[1]));
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isPinching || e.targetTouches.length !== 2) return;

    const currentDistance = getDistance(e.targetTouches[0], e.targetTouches[1]);
    const scale = currentDistance / initialDistance;
    setCurrentScale(scale);

    if (scale > 1 + gestureConfig.pinchThreshold / 100) {
      onPinchOut?.(scale);
    } else if (scale < 1 - gestureConfig.pinchThreshold / 100) {
      onPinchIn?.(scale);
    }
  };

  const handleTouchEnd = () => {
    setIsPinching(false);
    setCurrentScale(1);
  };

  return {
    onTouchStart: handleTouchStart,
    onTouchMove: handleTouchMove,
    onTouchEnd: handleTouchEnd,
    isPinching,
    scale: currentScale
  };
};

// Custom hook for drag gestures
export const useDragGesture = (
  onDragStart?: (position: { x: number; y: number }) => void,
  onDrag?: (position: { x: number; y: number }) => void,
  onDragEnd?: (position: { x: number; y: number }) => void
) => {
  const [isDragging, setIsDragging] = useState(false);
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const elementRef = useRef<HTMLElement>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.targetTouches.length !== 1) return;
    
    const touch = e.targetTouches[0];
    setIsDragging(true);
    setDragStart({ x: touch.clientX - dragPosition.x, y: touch.clientY - dragPosition.y });
    onDragStart?.(dragPosition);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.targetTouches.length !== 1) return;
    
    const touch = e.targetTouches[0];
    const newPosition = {
      x: touch.clientX - dragStart.x,
      y: touch.clientY - dragStart.y
    };
    
    setDragPosition(newPosition);
    onDrag?.(newPosition);
  };

  const handleTouchEnd = () => {
    if (isDragging) {
      setIsDragging(false);
      onDragEnd?.(dragPosition);
    }
  };

  return {
    onTouchStart: handleTouchStart,
    onTouchMove: handleTouchMove,
    onTouchEnd: handleTouchEnd,
    isDragging,
    position: dragPosition,
    elementRef
  };
};

// Utility to detect if an element is touch-friendly
export const isTouchFriendly = (element: HTMLElement): boolean => {
  const styles = window.getComputedStyle(element);
  const rect = element.getBoundingClientRect();
  
  // Check minimum touch target size (48dp)
  const minSize = isAndroid() ? 48 : 44;
  const width = Math.max(rect.width, parseInt(styles.width, 10));
  const height = Math.max(rect.height, parseInt(styles.height, 10));
  
  return width >= minSize && height >= minSize;
};

// Utility to make elements touch-friendly
export const makeTouchFriendly = (element: HTMLElement, minSize?: number) => {
  const size = minSize || (isAndroid() ? 48 : 44);
  const styles = window.getComputedStyle(element);
  
  if (parseInt(styles.width, 10) < size || parseInt(styles.height, 10) < size) {
    element.style.minWidth = `${size}px`;
    element.style.minHeight = `${size}px`;
    element.style.display = 'flex';
    element.style.alignItems = 'center';
    element.style.justifyContent = 'center';
  }
};

// Initialize touch optimizations
export const initTouchOptimizations = () => {
  if (!isMobile()) return;

  // Prevent default touch behaviors that interfere with gestures
  document.addEventListener('touchstart', (e) => {
    // Prevent zoom on double tap
    if (e.touches.length === 2) {
      e.preventDefault();
    }
  }, { passive: false });

  // Prevent context menu on long press
  document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
  });

  // Prevent text selection on touch
  document.addEventListener('selectstart', (e) => {
    e.preventDefault();
  });

  // Make all buttons touch-friendly
  const buttons = document.querySelectorAll('button, .btn, [role="button"]');
  buttons.forEach(button => {
    if (button instanceof HTMLElement) {
      makeTouchFriendly(button);
    }
  });

  console.log('Touch optimizations initialized');
};