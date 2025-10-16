import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { isAndroid, isMobile } from './androidUtils';

/**
 * Calendar integration utilities for Android devices
 */

export interface CalendarEvent {
  title: string;
  description?: string;
  startDate: Date;
  endDate?: Date;
  location?: string;
  allDay?: boolean;
  reminder?: number; // Minutes before event
}

// Create Google Calendar URL for web fallback
const createGoogleCalendarUrl = (event: CalendarEvent): string => {
  const params = new URLSearchParams();
  
  params.append('action', 'TEMPLATE');
  params.append('text', event.title);
  
  if (event.description) {
    params.append('details', event.description);
  }
  
  if (event.location) {
    params.append('location', event.location);
  }
  
  // Format dates for Google Calendar
  const formatDate = (date: Date): string => {
    return date.toISOString().replace(/-|:|\.\d\d\d/g, '');
  };
  
  params.append('dates', `${formatDate(event.startDate)}/${formatDate(event.endDate || event.startDate)}`);
  
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

// Create calendar file content for .ics format
const createICSContent = (event: CalendarEvent): string => {
  const formatDate = (date: Date): string => {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  };
  
  const now = new Date();
  const uid = `${now.getTime()}@astrology-app`;
  
  let icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Astrology App//Calendar Event//EN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatDate(now)}`,
    `DTSTART:${formatDate(event.startDate)}`
  ];
  
  if (event.endDate) {
    icsContent.push(`DTEND:${formatDate(event.endDate)}`);
  }
  
  icsContent.push(`SUMMARY:${event.title}`);
  
  if (event.description) {
    icsContent.push(`DESCRIPTION:${event.description.replace(/\n/g, '\\n')}`);
  }
  
  if (event.location) {
    icsContent.push(`LOCATION:${event.location}`);
  }
  
  if (event.allDay) {
    icsContent.push('X-MICROSOFT-CDO-ALLDAYEVENT:TRUE');
  }
  
  icsContent.push('END:VEVENT');
  icsContent.push('END:VCALENDAR');
  
  return icsContent.join('\r\n');
};

// Download .ics file
const downloadICSFile = (event: CalendarEvent): void => {
  const icsContent = createICSContent(event);
  const blob = new Blob([icsContent], { type: 'text/calendar' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `${event.title.replace(/[^a-z0-9]/gi, '_')}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
};

// Add event to calendar
export const addToCalendar = async (event: CalendarEvent): Promise<void> => {
  try {
    if (isMobile()) {
      // Try to use native calendar integration on mobile
      if (isAndroid()) {
        // For Android, we'll use the share functionality to open in calendar apps
        const icsContent = createICSContent(event);
        const blob = new Blob([icsContent], { type: 'text/calendar' });
        const reader = new FileReader();
        
        reader.onload = async () => {
          const base64data = reader.result as string;
          
          await Share.share({
            title: event.title,
            text: event.description || '',
            url: `data:text/calendar;base64,${base64data.split(',')[1]}`,
          });
        };
        
        reader.readAsDataURL(blob);
      }
    } else {
      // Fallback for web - open Google Calendar
      const calendarUrl = createGoogleCalendarUrl(event);
      window.open(calendarUrl, '_blank');
    }
  } catch (error) {
    console.error('Error adding to calendar:', error);
    
    // Ultimate fallback - download .ics file
    if (!isMobile()) {
      downloadICSFile(event);
    }
  }
};

// Add multiple events to calendar
export const addMultipleEventsToCalendar = async (events: CalendarEvent[]): Promise<void> => {
  for (const event of events) {
    await addToCalendar(event);
    // Add a small delay between events
    await new Promise(resolve => setTimeout(resolve, 500));
  }
};

// Create astrology-specific calendar events
export const createAstrologyEvent = (
  type: 'birth_chart' | 'horoscope' | 'transit' | 'retrograde',
  title: string,
  date: Date,
  description?: string
): CalendarEvent => {
  const baseEvent: CalendarEvent = {
    title,
    startDate: date,
    description,
    allDay: type === 'birth_chart',
    reminder: 15 // 15 minutes before
  };

  switch (type) {
    case 'birth_chart':
      return {
        ...baseEvent,
        title: `Birth Chart: ${title}`,
        description: `Birth chart reading for ${title}. ${description || ''}`,
        allDay: true
      };
      
    case 'horoscope':
      return {
        ...baseEvent,
        title: `Daily Horoscope: ${title}`,
        description: `Daily horoscope for ${title}. ${description || ''}`,
        allDay: true
      };
      
    case 'transit':
      return {
        ...baseEvent,
        title: `Planetary Transit: ${title}`,
        description: `Significant planetary transit: ${description || ''}`,
        reminder: 60 // 1 hour before
      };
      
    case 'retrograde':
      return {
        ...baseEvent,
        title: `Retrograde Period: ${title}`,
        description: `Retrograde period: ${description || ''}`,
        allDay: true,
        reminder: 1440 // 1 day before
      };
      
    default:
      return baseEvent;
  }
};

// Create moon phase events
export const createMoonPhaseEvent = (
  phase: 'new' | 'waxing_crescent' | 'first_quarter' | 'waxing_gibbous' | 'full' | 'waning_gibbous' | 'last_quarter' | 'waning_crescent',
  date: Date,
  description?: string
): CalendarEvent => {
  const phaseNames = {
    new: 'New Moon',
    waxing_crescent: 'Waxing Crescent',
    first_quarter: 'First Quarter',
    waxing_gibbous: 'Waxing Gibbous',
    full: 'Full Moon',
    waning_gibbous: 'Waning Gibbous',
    last_quarter: 'Last Quarter',
    waning_crescent: 'Waning Crescent'
  };

  return createAstrologyEvent(
    'transit',
    phaseNames[phase],
    date,
    `Moon phase: ${phaseNames[phase]}. ${description || ''}`
  );
};

// Create zodiac season events
export const createZodiacSeasonEvent = (
  sign: string,
  startDate: Date,
  endDate: Date
): CalendarEvent => {
  return {
    title: `${sign} Season Begins`,
    description: `The astrological season of ${sign} begins today.`,
    startDate,
    endDate,
    allDay: true,
    reminder: 1440 // 1 day before
  };
};

// Create retrograde events
export const createRetrogradeEvent = (
  planet: string,
  startDate: Date,
  endDate: Date,
  description?: string
): CalendarEvent => {
  return {
    title: `${planet} Retrograde`,
    description: `${planet} enters retrograde. ${description || ''}`,
    startDate,
    endDate,
    allDay: true,
    reminder: 1440 // 1 day before
  };
};

// Check if calendar is available
export const isCalendarAvailable = (): boolean => {
  return isMobile();
};

// Get supported calendar features
export const getCalendarFeatures = () => {
  return {
    canAddEvents: isMobile(),
    canShareEvents: true,
    supportsReminders: isAndroid(),
    supportsRecurringEvents: isAndroid(),
    supportsMultipleCalendars: isAndroid()
  };
};