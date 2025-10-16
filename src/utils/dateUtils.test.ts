import { describe, it, expect } from 'vitest';
import {
  formatDate,
  formatTime,
  formatDateTime,
  parseDate,
  parseTime,
  isValidDate,
  isValidTime,
  getCurrentDate,
  getCurrentTime,
  toUTC,
  fromUTC,
  daysDifference,
  getZodiacSign,
} from './dateUtils';

describe('dateUtils', () => {
  describe('formatDate', () => {
    it('should format date string correctly', () => {
      const result = formatDate('2023-01-15');
      expect(result).toBe('January 15, 2023');
    });

    it('should handle invalid date', () => {
      const result = formatDate('invalid-date');
      expect(result).toBe('Invalid Date');
    });

    it('should use custom format', () => {
      const result = formatDate('2023-01-15', 'MM/dd/yyyy');
      expect(result).toBe('01/15/2023');
    });
  });

  describe('formatTime', () => {
    it('should format time string correctly', () => {
      const result = formatTime('14:30');
      expect(result).toBe('2:30 PM');
    });

    it('should handle invalid time', () => {
      const result = formatTime('invalid-time');
      expect(result).toBe('Invalid Time');
    });
  });

  describe('formatDateTime', () => {
    it('should format datetime string correctly', () => {
      const result = formatDateTime('2023-01-15T14:30:00');
      expect(result).toBe('January 15, 2023 at 2:30 PM');
    });

    it('should handle invalid datetime', () => {
      const result = formatDateTime('invalid-datetime');
      expect(result).toBe('Invalid Date');
    });
  });

  describe('parseDate', () => {
    it('should parse valid date string', () => {
      const result = parseDate('2023-01-15');
      expect(result).toBeInstanceOf(Date);
      expect(result?.getFullYear()).toBe(2023);
      expect(result?.getMonth()).toBe(0);
      expect(result?.getDate()).toBe(15);
    });

    it('should return null for invalid date', () => {
      const result = parseDate('invalid-date');
      expect(result).toBeNull();
    });
  });

  describe('parseTime', () => {
    it('should parse valid time string', () => {
      const result = parseTime('14:30');
      expect(result).toBeInstanceOf(Date);
      expect(result?.getHours()).toBe(14);
      expect(result?.getMinutes()).toBe(30);
    });

    it('should return null for invalid time', () => {
      const result = parseTime('invalid-time');
      expect(result).toBeNull();
    });
  });

  describe('isValidDate', () => {
    it('should return true for valid date', () => {
      expect(isValidDate('2023-01-15')).toBe(true);
    });

    it('should return false for invalid date', () => {
      expect(isValidDate('invalid-date')).toBe(false);
    });
  });

  describe('isValidTime', () => {
    it('should return true for valid time', () => {
      expect(isValidTime('14:30')).toBe(true);
    });

    it('should return false for invalid time', () => {
      expect(isValidTime('invalid-time')).toBe(false);
    });
  });

  describe('getCurrentDate', () => {
    it('should return current date in ISO format', () => {
      const result = getCurrentDate();
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });

  describe('getCurrentTime', () => {
    it('should return current time in HH:MM format', () => {
      const result = getCurrentTime();
      expect(result).match(/^\d{2}:\d{2}$/);
    });
  });

  describe('toUTC', () => {
    it('should convert date to UTC', () => {
      const result = toUTC('2023-01-15');
      expect(result).toContain('T');
      expect(result).toContain('Z');
    });

    it('should return empty string for invalid date', () => {
      const result = toUTC('invalid-date');
      expect(result).toBe('');
    });
  });

  describe('fromUTC', () => {
    it('should convert UTC date to local', () => {
      const utcDate = '2023-01-15T14:30:00Z';
      const result = fromUTC(utcDate);
      expect(result).toContain('T');
    });

    it('should return empty string for invalid date', () => {
      const result = fromUTC('invalid-date');
      expect(result).toBe('');
    });
  });

  describe('daysDifference', () => {
    it('should calculate days between two dates', () => {
      const result = daysDifference('2023-01-15', '2023-01-20');
      expect(result).toBe(5);
    });

    it('should handle same date', () => {
      const result = daysDifference('2023-01-15', '2023-01-15');
      expect(result).toBe(0);
    });

    it('should return 0 for invalid dates', () => {
      const result = daysDifference('invalid-date', '2023-01-20');
      expect(result).toBe(0);
    });
  });

  describe('getZodiacSign', () => {
    it('should return correct zodiac sign for dates', () => {
      expect(getZodiacSign('2023-03-21')).toBe('aries');
      expect(getZodiacSign('2023-04-20')).toBe('taurus');
      expect(getZodiacSign('2023-05-21')).toBe('gemini');
      expect(getZodiacSign('2023-06-21')).toBe('cancer');
      expect(getZodiacSign('2023-07-23')).toBe('leo');
      expect(getZodiacSign('2023-08-23')).toBe('virgo');
      expect(getZodiacSign('2023-09-23')).toBe('libra');
      expect(getZodiacSign('2023-10-23')).toBe('scorpio');
      expect(getZodiacSign('2023-11-22')).toBe('sagittarius');
      expect(getZodiacSign('2023-12-22')).toBe('capricorn');
      expect(getZodiacSign('2023-01-20')).toBe('aquarius');
      expect(getZodiacSign('2023-02-19')).toBe('pisces');
    });

    it('should return empty string for invalid date', () => {
      expect(getZodiacSign('invalid-date')).toBe('');
    });
  });
});