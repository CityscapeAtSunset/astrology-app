import { format, parseISO, isValid } from 'date-fns';

/**
 * Formats a date string to a readable format
 */
export const formatDate = (dateString: string, formatString: string = 'PPP'): string => {
  try {
    const date = typeof dateString === 'string' ? parseISO(dateString) : dateString;
    if (!isValid(date)) {
      return 'Invalid Date';
    }
    return format(date, formatString);
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Invalid Date';
  }
};

/**
 * Formats a time string to a readable format
 */
export const formatTime = (timeString: string, formatString: string = 'p'): string => {
  try {
    const date = typeof timeString === 'string' ? parseISO(`1970-01-01T${timeString}`) : timeString;
    if (!isValid(date)) {
      return 'Invalid Time';
    }
    return format(date, formatString);
  } catch (error) {
    console.error('Error formatting time:', error);
    return 'Invalid Time';
  }
};

/**
 * Formats a datetime string to a readable format
 */
export const formatDateTime = (dateTimeString: string, formatString: string = 'PPPp'): string => {
  try {
    const date = typeof dateTimeString === 'string' ? parseISO(dateTimeString) : dateTimeString;
    if (!isValid(date)) {
      return 'Invalid Date';
    }
    return format(date, formatString);
  } catch (error) {
    console.error('Error formatting datetime:', error);
    return 'Invalid Date';
  }
};

/**
 * Parses a date string and returns a Date object
 */
export const parseDate = (dateString: string): Date | null => {
  try {
    const date = parseISO(dateString);
    return isValid(date) ? date : null;
  } catch (error) {
    console.error('Error parsing date:', error);
    return null;
  }
};

/**
 * Parses a time string and returns a Date object
 */
export const parseTime = (timeString: string): Date | null => {
  try {
    const date = parseISO(`1970-01-01T${timeString}`);
    return isValid(date) ? date : null;
  } catch (error) {
    console.error('Error parsing time:', error);
    return null;
  }
};

/**
 * Checks if a date is valid
 */
export const isValidDate = (dateString: string): boolean => {
  const date = parseDate(dateString);
  return date !== null;
};

/**
 * Checks if a time is valid
 */
export const isValidTime = (timeString: string): boolean => {
  const date = parseTime(timeString);
  return date !== null;
};

/**
 * Gets the current date in ISO format
 */
export const getCurrentDate = (): string => {
  return new Date().toISOString().split('T')[0];
};

/**
 * Gets the current time in ISO format
 */
export const getCurrentTime = (): string => {
  return new Date().toTimeString().split(' ')[0].substring(0, 5);
};

/**
 * Converts a date to UTC
 */
export const toUTC = (dateString: string): string => {
  const date = parseDate(dateString);
  if (!date) return '';
  return date.toISOString();
};

/**
 * Converts a UTC date to local
 */
export const fromUTC = (utcDateString: string): string => {
  const date = parseDate(utcDateString);
  if (!date) return '';
  return new Date(date).toISOString();
};

/**
 * Calculates the difference between two dates in days
 */
export const daysDifference = (startDate: string, endDate: string): number => {
  const start = parseDate(startDate);
  const end = parseDate(endDate);
  
  if (!start || !end) return 0;
  
  const timeDiff = end.getTime() - start.getTime();
  return Math.ceil(timeDiff / (1000 * 3600 * 24));
};

/**
 * Gets the zodiac sign for a given date
 */
export const getZodiacSign = (dateString: string): string => {
  const date = parseDate(dateString);
  if (!date) return '';
  
  const month = date.getMonth() + 1;
  const day = date.getDate();
  
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return 'aries';
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return 'taurus';
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return 'gemini';
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return 'cancer';
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return 'leo';
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return 'virgo';
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return 'libra';
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return 'scorpio';
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return 'sagittarius';
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return 'capricorn';
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return 'aquarius';
  if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return 'pisces';
  
  return '';
};