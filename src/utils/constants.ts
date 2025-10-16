/**
 * Application constants
 */

// Zodiac signs
export const ZODIAC_SIGNS = [
  { id: 'aries', name: 'Aries', symbol: '♈', element: 'fire', quality: 'cardinal', ruler: 'mars' },
  { id: 'taurus', name: 'Taurus', symbol: '♉', element: 'earth', quality: 'fixed', ruler: 'venus' },
  { id: 'gemini', name: 'Gemini', symbol: '♊', element: 'air', quality: 'mutable', ruler: 'mercury' },
  { id: 'cancer', name: 'Cancer', symbol: '♋', element: 'water', quality: 'cardinal', ruler: 'moon' },
  { id: 'leo', name: 'Leo', symbol: '♌', element: 'fire', quality: 'fixed', ruler: 'sun' },
  { id: 'virgo', name: 'Virgo', symbol: '♍', element: 'earth', quality: 'mutable', ruler: 'mercury' },
  { id: 'libra', name: 'Libra', symbol: '♎', element: 'air', quality: 'cardinal', ruler: 'venus' },
  { id: 'scorpio', name: 'Scorpio', symbol: '♏', element: 'water', quality: 'fixed', ruler: 'pluto' },
  { id: 'sagittarius', name: 'Sagittarius', symbol: '♐', element: 'fire', quality: 'mutable', ruler: 'jupiter' },
  { id: 'capricorn', name: 'Capricorn', symbol: '♑', element: 'earth', quality: 'cardinal', ruler: 'saturn' },
  { id: 'aquarius', name: 'Aquarius', symbol: '♒', element: 'air', quality: 'fixed', ruler: 'uranus' },
  { id: 'pisces', name: 'Pisces', symbol: '♓', element: 'water', quality: 'mutable', ruler: 'neptune' },
];

// Planets
export const PLANETS = [
  { id: 'sun', name: 'Sun', symbol: '☉' },
  { id: 'moon', name: 'Moon', symbol: '☽' },
  { id: 'mercury', name: 'Mercury', symbol: '☿' },
  { id: 'venus', name: 'Venus', symbol: '♀' },
  { id: 'mars', name: 'Mars', symbol: '♂' },
  { id: 'jupiter', name: 'Jupiter', symbol: '♃' },
  { id: 'saturn', name: 'Saturn', symbol: '♄' },
  { id: 'uranus', name: 'Uranus', symbol: '♅' },
  { id: 'neptune', name: 'Neptune', symbol: '♆' },
  { id: 'pluto', name: 'Pluto', symbol: '♇' },
];

// Aspects
export const ASPECTS = [
  { id: 'conjunction', name: 'Conjunction', angle: 0, orb: 8, color: '#FF6B6B' },
  { id: 'opposition', name: 'Opposition', angle: 180, orb: 8, color: '#4ECDC4' },
  { id: 'trine', name: 'Trine', angle: 120, orb: 8, color: '#45B7D1' },
  { id: 'square', name: 'Square', angle: 90, orb: 8, color: '#F7DC6F' },
  { id: 'sextile', name: 'Sextile', angle: 60, orb: 6, color: '#BB8FCE' },
  { id: 'quincunx', name: 'Quincunx', angle: 150, orb: 3, color: '#85C1E2' },
  { id: 'semi-sextile', name: 'Semi-Sextile', angle: 30, orb: 2, color: '#F8B739' },
];

// House systems
export const HOUSE_SYSTEMS = [
  { id: 'placidus', name: 'Placidus' },
  { id: 'koch', name: 'Koch' },
  { id: 'regiomontanus', name: 'Regiomontanus' },
  { id: 'campanus', name: 'Campanus' },
  { id: 'equal', name: 'Equal' },
  { id: 'whole-sign', name: 'Whole Sign' },
];

// Chart types
export const CHART_TYPES = [
  { id: 'natal', name: 'Natal Chart' },
  { id: 'transit', name: 'Transit Chart' },
  { id: 'composite', name: 'Composite Chart' },
  { id: 'progressed', name: 'Progressed Chart' },
  { id: 'solar-return', name: 'Solar Return' },
  { id: 'lunar-return', name: 'Lunar Return' },
];

// Horoscope periods
export const HOROSCOPE_PERIODS = [
  { id: 'daily', name: 'Daily' },
  { id: 'weekly', name: 'Weekly' },
  { id: 'monthly', name: 'Monthly' },
  { id: 'yearly', name: 'Yearly' },
];

// Horoscope categories
export const HOROSCOPE_CATEGORIES = [
  { id: 'love', name: 'Love & Relationships', color: '#FF6B9D' },
  { id: 'career', name: 'Career & Work', color: '#C44569' },
  { id: 'health', name: 'Health & Wellness', color: '#524763' },
  { id: 'finance', name: 'Finance & Money', color: '#5CDB95' },
  { id: 'family', name: 'Family & Home', color: '#05386B' },
  { id: 'spirituality', name: 'Spirituality', color: '#8E44AD' },
  { id: 'creativity', name: 'Creativity', color: '#F39C12' },
  { id: 'social', name: 'Social Life', color: '#3498DB' },
];

// Elements
export const ELEMENTS = [
  { id: 'fire', name: 'Fire', color: '#E74C3C' },
  { id: 'earth', name: 'Earth', color: '#2ECC71' },
  { id: 'air', name: 'Air', color: '#3498DB' },
  { id: 'water', name: 'Water', color: '#5DADE2' },
];

// Qualities
export const QUALITIES = [
  { id: 'cardinal', name: 'Cardinal' },
  { id: 'fixed', name: 'Fixed' },
  { id: 'mutable', name: 'Mutable' },
];

// Color palette
export const COLORS = {
  primary: '#6C5CE7',
  secondary: '#A29BFE',
  tertiary: '#FD79A8',
  success: '#00B894',
  warning: '#FDCB6E',
  danger: '#E17055',
  dark: '#2D3436',
  medium: '#636E72',
  light: '#DFE6E9',
  background: '#FFFFFF',
  surface: '#F5F3F0',
  text: '#2D3436',
  textSecondary: '#636E72',
  border: '#DDD',
  shadow: 'rgba(0, 0, 0, 0.1)',
};

// Dark theme colors
export const DARK_COLORS = {
  primary: '#6C5CE7',
  secondary: '#A29BFE',
  tertiary: '#FD79A8',
  success: '#00B894',
  warning: '#FDCB6E',
  danger: '#E17055',
  dark: '#2D3436',
  medium: '#636E72',
  light: '#DFE6E9',
  background: '#1A1A2E',
  surface: '#16213E',
  text: '#F5F3F0',
  textSecondary: '#B2BEC3',
  border: '#2C3E50',
  shadow: 'rgba(0, 0, 0, 0.3)',
};

// Animation durations (in seconds)
export const ANIMATION_DURATIONS = {
  fast: 0.2,
  normal: 0.3,
  slow: 0.5,
  slower: 0.8,
};

// Breakpoints (in pixels)
export const BREAKPOINTS = {
  xs: 0,
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200,
};

// API endpoints
export const API_ENDPOINTS = {
  charts: '/api/v1/charts',
  profiles: '/api/v1/profiles',
  horoscopes: '/api/v1/horoscopes',
  locations: '/api/v1/locations',
  planets: '/api/v1/planets',
};

// Local storage keys
export const STORAGE_KEYS = {
  profiles: 'astrology_profiles',
  charts: 'astrology_charts',
  horoscopes: 'astrology_horoscopes',
  settings: 'astrology_settings',
  currentProfile: 'astrology_current_profile',
  theme: 'astrology_theme',
};

// Error messages
export const ERROR_MESSAGES = {
  network: 'Network error. Please check your connection and try again.',
  server: 'Server error. Please try again later.',
  validation: 'Please check your input and try again.',
  notFound: 'The requested resource was not found.',
  unauthorized: 'You are not authorized to perform this action.',
  unknown: 'An unknown error occurred. Please try again.',
};

// Success messages
export const SUCCESS_MESSAGES = {
  profileCreated: 'Profile created successfully!',
  profileUpdated: 'Profile updated successfully!',
  profileDeleted: 'Profile deleted successfully!',
  chartCalculated: 'Chart calculated successfully!',
  chartSaved: 'Chart saved successfully!',
  horoscopeGenerated: 'Horoscope generated successfully!',
};

// Validation rules
export const VALIDATION_RULES = {
  name: {
    required: true,
    minLength: 1,
    maxLength: 100,
  },
  date: {
    required: true,
    format: 'YYYY-MM-DD',
  },
  time: {
    required: false,
    format: 'HH:MM',
  },
  location: {
    required: true,
    minLength: 1,
    maxLength: 200,
  },
  latitude: {
    required: true,
    min: -90,
    max: 90,
  },
  longitude: {
    required: true,
    min: -180,
    max: 180,
  },
};

// Chart display settings
export const CHART_DISPLAY_DEFAULTS = {
  showAspects: true,
  showHouses: true,
  showDegrees: true,
  showSymbols: true,
  aspectTypes: ['conjunction', 'opposition', 'trine', 'square', 'sextile'],
};

// Notification settings
export const NOTIFICATION_DEFAULTS = {
  horoscope: true,
  transits: true,
  moonPhases: true,
  retrogrades: true,
};

// Privacy settings
export const PRIVACY_DEFAULTS = {
  shareData: false,
  analytics: false,
  crashReporting: true,
};

// App settings
export const APP_DEFAULTS = {
  autoSave: true,
  hapticFeedback: true,
  soundEffects: true,
  animations: true,
};