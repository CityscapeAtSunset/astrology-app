import { Variants, motion } from 'framer-motion';

/**
 * Common animation variants for UI elements
 */
export const fadeInOut: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

export const slideInFromBottom: Variants = {
  hidden: { y: 50, opacity: 0 },
  visible: { y: 0, opacity: 1 },
  exit: { y: 50, opacity: 0 },
};

export const slideInFromTop: Variants = {
  hidden: { y: -50, opacity: 0 },
  visible: { y: 0, opacity: 1 },
  exit: { y: -50, opacity: 0 },
};

export const slideInFromLeft: Variants = {
  hidden: { x: -50, opacity: 0 },
  visible: { x: 0, opacity: 1 },
  exit: { x: -50, opacity: 0 },
};

export const slideInFromRight: Variants = {
  hidden: { x: 50, opacity: 0 },
  visible: { x: 0, opacity: 1 },
  exit: { x: 50, opacity: 0 },
};

export const scaleIn: Variants = {
  hidden: { scale: 0.8, opacity: 0 },
  visible: { scale: 1, opacity: 1 },
  exit: { scale: 0.8, opacity: 0 },
};

export const rotateIn: Variants = {
  hidden: { rotate: -10, opacity: 0 },
  visible: { rotate: 0, opacity: 1 },
  exit: { rotate: 10, opacity: 0 },
};

/**
 * Chart-specific animations
 */
export const chartWheelRotation: Variants = {
  hidden: { rotate: 0 },
  visible: { rotate: 360 },
};

export const planetAppear: Variants = {
  hidden: { scale: 0, opacity: 0 },
  visible: { scale: 1, opacity: 1 },
};

export const aspectLineDraw: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: { pathLength: 1, opacity: 1 },
};

/**
 * Page transition animations
 */
export const pageTransition: Variants = {
  hidden: { opacity: 0, x: 100 },
  visible: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -100 },
};

/**
 * Modal animations
 */
export const modalOverlay: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

export const modalContent: Variants = {
  hidden: { scale: 0.8, opacity: 0 },
  visible: { scale: 1, opacity: 1 },
  exit: { scale: 0.8, opacity: 0 },
};

/**
 * Tab animation variants
 */
export const tabIndicator: Variants = {
  hidden: { width: 0 },
  visible: { width: '100%' },
};

/**
 * List item animations
 */
export const listItemStagger: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export const listContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

/**
 * Loading animations
 */
export const spinner: Variants = {
  hidden: { rotate: 0 },
  visible: {
    rotate: 360,
    transition: {
      repeat: Infinity,
      duration: 1,
      ease: 'linear',
    },
  },
};

export const pulse: Variants = {
  hidden: { scale: 1 },
  visible: {
    scale: [1, 1.05, 1],
    transition: {
      repeat: Infinity,
      duration: 1.5,
    },
  },
};

/**
 * Button hover animations
 */
export const buttonHover: Variants = {
  hover: { scale: 1.05 },
  tap: { scale: 0.95 },
};

/**
 * Notification animations
 */
export const notificationSlideIn: Variants = {
  hidden: { x: 300, opacity: 0 },
  visible: { x: 0, opacity: 1 },
  exit: { x: 300, opacity: 0 },
};

/**
 * Custom animation hooks
 */
export const useAnimatedValue = (initialValue: number) => {
  return motion.useSpring(initialValue);
};

/**
 * Easing functions
 */
export const easing = {
  easeInOut: [0.4, 0, 0.2, 1],
  easeIn: [0.4, 0, 1, 1],
  easeOut: [0, 0, 0.2, 1],
  easeInBack: [0.6, -0.28, 0.735, 0.045],
  easeOutBack: [0.175, 0.885, 0.32, 1.275],
  easeInOutBack: [0.68, -0.55, 0.265, 1.55],
};

/**
 * Animation duration constants
 */
export const duration = {
  fast: 0.2,
  normal: 0.3,
  slow: 0.5,
  slower: 0.8,
};

/**
 * Creates a staggered animation for list items
 */
export const createStaggerAnimation = (staggerTime: number = 0.1) => ({
  hidden: {},
  visible: {
    transition: {
      staggerChildren: staggerTime,
    },
  },
});

/**
 * Creates a custom animation variant
 */
export const createVariant = (
  hidden: any,
  visible: any,
  exit?: any
): Variants => ({
  hidden,
  visible,
  exit: exit || hidden,
});

/**
 * Animation presets for common UI patterns
 */
export const presets = {
  fadeIn: fadeInOut,
  slideUp: slideInFromBottom,
  slideDown: slideInFromTop,
  slideLeft: slideInFromRight,
  slideRight: slideInFromLeft,
  scale: scaleIn,
  rotate: rotateIn,
  page: pageTransition,
  modal: {
    overlay: modalOverlay,
    content: modalContent,
  },
  list: {
    container: listContainer,
    item: listItemStagger,
  },
  loading: {
    spinner,
    pulse,
  },
  button: buttonHover,
  notification: notificationSlideIn,
  chart: {
    wheel: chartWheelRotation,
    planet: planetAppear,
    aspect: aspectLineDraw,
  },
};