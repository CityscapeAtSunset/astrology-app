import { describe, it, expect, vi } from 'vitest';
import {
  formatLocation,
  isValidLatitude,
  isValidLongitude,
  isValidLocation,
  parseCoordinates,
  formatCoordinates,
  calculateDistance,
  getCurrentLocation,
  geolocationToLocation,
  searchLocations,
  getTimezone,
  isWithinRadius,
} from './locationUtils';

// Mock navigator.geolocation
const mockGeolocation = {
  getCurrentPosition: vi.fn(),
};

Object.defineProperty(global.navigator, 'geolocation', {
  value: mockGeolocation,
  writable: true,
});

describe('locationUtils', () => {
  describe('formatLocation', () => {
    it('should format location with name and country', () => {
      const location = {
        name: 'New York',
        country: 'United States',
        latitude: 40.7128,
        longitude: -74.0060,
        timezone: 'America/New_York',
      };
      expect(formatLocation(location)).toBe('New York, United States');
    });

    it('should handle location with same name and country', () => {
      const location = {
        name: 'Singapore',
        country: 'Singapore',
        latitude: 1.3521,
        longitude: 103.8198,
        timezone: 'Asia/Singapore',
      };
      expect(formatLocation(location)).toBe('Singapore');
    });

    it('should handle empty location', () => {
      expect(formatLocation(null as any)).toBe('');
      expect(formatLocation(undefined as any)).toBe('');
    });
  });

  describe('isValidLatitude', () => {
    it('should return true for valid latitude', () => {
      expect(isValidLatitude(0)).toBe(true);
      expect(isValidLatitude(45.5)).toBe(true);
      expect(isValidLatitude(-45.5)).toBe(true);
      expect(isValidLatitude(90)).toBe(true);
      expect(isValidLatitude(-90)).toBe(true);
    });

    it('should return false for invalid latitude', () => {
      expect(isValidLatitude(90.1)).toBe(false);
      expect(isValidLatitude(-90.1)).toBe(false);
      expect(isValidLatitude(100)).toBe(false);
      expect(isValidLatitude(-100)).toBe(false);
    });
  });

  describe('isValidLongitude', () => {
    it('should return true for valid longitude', () => {
      expect(isValidLongitude(0)).toBe(true);
      expect(isValidLongitude(45.5)).toBe(true);
      expect(isValidLongitude(-45.5)).toBe(true);
      expect(isValidLongitude(180)).toBe(true);
      expect(isValidLongitude(-180)).toBe(true);
    });

    it('should return false for invalid longitude', () => {
      expect(isValidLongitude(180.1)).toBe(false);
      expect(isValidLongitude(-180.1)).toBe(false);
      expect(isValidLongitude(200)).toBe(false);
      expect(isValidLongitude(-200)).toBe(false);
    });
  });

  describe('isValidLocation', () => {
    it('should return true for valid location', () => {
      const location = {
        name: 'New York',
        country: 'United States',
        latitude: 40.7128,
        longitude: -74.0060,
        timezone: 'America/New_York',
      };
      expect(isValidLocation(location)).toBe(true);
    });

    it('should return false for invalid location', () => {
      expect(isValidLocation(null as any)).toBe(false);
      expect(isValidLocation(undefined as any)).toBe(false);
      
      const invalidLocation = {
        name: 'Invalid',
        country: 'Nowhere',
        latitude: 100, // Invalid latitude
        longitude: -200, // Invalid longitude
        timezone: 'Invalid/Timezone',
      };
      expect(isValidLocation(invalidLocation)).toBe(false);
    });
  });

  describe('parseCoordinates', () => {
    it('should parse valid coordinates string', () => {
      const result = parseCoordinates('40.7128, -74.0060');
      expect(result).toEqual({
        latitude: 40.7128,
        longitude: -74.0060,
      });
    });

    it('should handle different coordinate formats', () => {
      const result = parseCoordinates('-33.8688, 151.2093');
      expect(result).toEqual({
        latitude: -33.8688,
        longitude: 151.2093,
      });
    });

    it('should return null for invalid coordinates', () => {
      expect(parseCoordinates('invalid')).toBeNull();
      expect(parseCoordinates('40.7128, -74.0060, extra')).toBeNull();
      expect(parseCoordinates('100, -74.0060')).toBeNull(); // Invalid latitude
      expect(parseCoordinates('40.7128, -200')).toBeNull(); // Invalid longitude
    });
  });

  describe('formatCoordinates', () => {
    it('should format coordinates correctly', () => {
      const result = formatCoordinates(40.7128, -74.0060);
      expect(result).toBe('40.712800, -74.006000');
    });
  });

  describe('calculateDistance', () => {
    it('should calculate distance between two points', () => {
      const distance = calculateDistance(40.7128, -74.0060, 51.5074, -0.1278);
      expect(distance).toBeCloseTo(5570, 0); // Approximately 5570 km between NYC and London
    });

    it('should return 0 for same coordinates', () => {
      const distance = calculateDistance(40.7128, -74.0060, 40.7128, -74.0060);
      expect(distance).toBe(0);
    });
  });

  describe('isWithinRadius', () => {
    it('should return true if location is within radius', () => {
      const location1 = { latitude: 40.7128, longitude: -74.0060 };
      const location2 = { latitude: 40.7589, longitude: -73.9851 }; // About 6 km away
      
      expect(isWithinRadius(location1, location2, 10)).toBe(true);
      expect(isWithinRadius(location1, location2, 5)).toBe(false);
    });

    it('should return false if location is outside radius', () => {
      const location1 = { latitude: 40.7128, longitude: -74.0060 };
      const location2 = { latitude: 51.5074, longitude: -0.1278 }; // London
      
      expect(isWithinRadius(location1, location2, 100)).toBe(false);
    });
  });

  describe('getCurrentLocation', () => {
    it('should return promise that resolves with position', async () => {
      const mockPosition = {
        coords: {
          latitude: 40.7128,
          longitude: -74.0060,
          accuracy: 10,
        },
        timestamp: Date.now(),
      };

      mockGeolocation.getCurrentPosition.mockImplementation((success) => {
        success(mockPosition as any);
      });

      const result = await getCurrentLocation();
      expect(result).toBe(mockPosition);
    });

    it('should reject when geolocation is not supported', async () => {
      Object.defineProperty(global.navigator, 'geolocation', {
        value: undefined,
        writable: true,
      });

      await expect(getCurrentLocation()).rejects.toThrow('Geolocation is not supported by this browser');
    });
  });

  describe('geolocationToLocation', () => {
    it('should convert geolocation position to location object', async () => {
      const mockPosition = {
        coords: {
          latitude: 40.7128,
          longitude: -74.0060,
          accuracy: 10,
        },
        timestamp: Date.now(),
      };

      const result = await geolocationToLocation(mockPosition as any);
      expect(result).toEqual({
        name: 'Current Location',
        country: '',
        latitude: 40.7128,
        longitude: -74.0060,
        timezone: expect.any(String), // Will vary based on environment
      });
    });
  });

  describe('searchLocations', () => {
    it('should return empty array (mock implementation)', async () => {
      const result = await searchLocations('New York');
      expect(result).toEqual([]);
    });
  });

  describe('getTimezone', () => {
    it('should return timezone information (mock implementation)', async () => {
      const result = await getTimezone(40.7128, -74.0060);
      expect(result).toEqual({
        timezone: expect.any(String),
        offset: expect.any(String),
        dst: expect.any(Boolean),
      });
    });
  });
});