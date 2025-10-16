import { Location } from '@/types';

/**
 * Formats a location object into a readable string
 */
export const formatLocation = (location: Location): string => {
  if (!location) return '';
  
  const parts = [location.name];
  if (location.country && location.country !== location.name) {
    parts.push(location.country);
  }
  
  return parts.join(', ');
};

/**
 * Validates latitude coordinate
 */
export const isValidLatitude = (latitude: number): boolean => {
  return latitude >= -90 && latitude <= 90;
};

/**
 * Validates longitude coordinate
 */
export const isValidLongitude = (longitude: number): boolean => {
  return longitude >= -180 && longitude <= 180;
};

/**
 * Validates a location object
 */
export const isValidLocation = (location: Partial<Location>): boolean => {
  if (!location) return false;
  
  if (
    location.latitude !== undefined &&
    !isValidLatitude(location.latitude)
  ) {
    return false;
  }
  
  if (
    location.longitude !== undefined &&
    !isValidLongitude(location.longitude)
  ) {
    return false;
  }
  
  return true;
};

/**
 * Parses coordinates from a string
 */
export const parseCoordinates = (coordinatesString: string): { latitude: number; longitude: number } | null => {
  const regex = /^(-?\d+\.?\d*),\s*(-?\d+\.?\d*)$/;
  const match = coordinatesString.match(regex);
  
  if (!match) return null;
  
  const latitude = parseFloat(match[1]);
  const longitude = parseFloat(match[2]);
  
  if (!isValidLatitude(latitude) || !isValidLongitude(longitude)) {
    return null;
  }
  
  return { latitude, longitude };
};

/**
 * Formats coordinates into a string
 */
export const formatCoordinates = (latitude: number, longitude: number): string => {
  return `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
};

/**
 * Calculates the distance between two coordinates in kilometers
 */
export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

/**
 * Converts degrees to radians
 */
const toRadians = (degrees: number): number => {
  return degrees * (Math.PI / 180);
};

/**
 * Gets the user's current location using the browser's geolocation API
 */
export const getCurrentLocation = (): Promise<GeolocationPosition> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser'));
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => resolve(position),
      (error) => reject(error),
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes
      }
    );
  });
};

/**
 * Converts a GeolocationPosition to a Location object
 */
export const geolocationToLocation = async (
  position: GeolocationPosition
): Promise<Location> => {
  const { latitude, longitude } = position.coords;
  
  // This would typically involve a reverse geocoding API call
  // For now, we'll return a basic location object
  return {
    name: 'Current Location',
    country: '',
    latitude,
    longitude,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
};

/**
 * Searches for locations by query string
 * This would typically connect to a geocoding API
 */
export const searchLocations = async (query: string): Promise<Location[]> => {
  // This is a mock implementation
  // In a real app, you would call a geocoding API like Google Maps, OpenStreetMap, etc.
  return [];
};

/**
 * Gets timezone information for coordinates
 * This would typically connect to a timezone API
 */
export const getTimezone = async (
  latitude: number,
  longitude: number
): Promise<{ timezone: string; offset: string; dst: boolean }> => {
  // This is a mock implementation
  // In a real app, you would call a timezone API
  return {
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    offset: new Date().getTimezoneOffset().toString(),
    dst: false,
  };
};

/**
 * Checks if a location is within a certain radius of another location
 */
export const isWithinRadius = (
  location1: { latitude: number; longitude: number },
  location2: { latitude: number; longitude: number },
  radiusKm: number
): boolean => {
  const distance = calculateDistance(
    location1.latitude,
    location1.longitude,
    location2.latitude,
    location2.longitude
  );
  
  return distance <= radiusKm;
};