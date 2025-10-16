export interface Horoscope {
  id: string;
  profileId: string;
  period: HoroscopePeriod;
  date: string;
  categories: HoroscopeCategory[];
  metadata: HoroscopeMetadata;
  createdAt: string;
  updatedAt: string;
}

export interface HoroscopeCategory {
  id: string;
  name: HoroscopeCategoryName;
  title: string;
  content: string;
  intensity: number; // 1-10 scale
  advice: string;
  keywords: string[];
  relevantPlanets: string[];
  relevantAspects: string[];
}

export interface HoroscopeMetadata {
  sunSign: string;
  moonSign: string;
  risingSign: string;
  dominantElement: string;
  dominantQuality: string;
  currentTransits: string[];
  moonPhase: string;
  mercuryRetrograde: boolean;
  venusRetrograde: boolean;
  marsRetrograde: boolean;
  jupiterRetrograde: boolean;
  saturnRetrograde: boolean;
}

export interface HoroscopeRequest {
  profileId: string;
  period: HoroscopePeriod;
  date: string;
  categories?: HoroscopeCategoryName[];
  language?: string;
}

export interface HoroscopeGenerationParams {
  profileId: string;
  period: HoroscopePeriod;
  date: string;
  categories: HoroscopeCategoryName[];
  language: string;
  includeTransits: boolean;
  includeMoonPhase: boolean;
  includeRetrogrades: boolean;
}

export type HoroscopePeriod = 'daily' | 'weekly' | 'monthly' | 'yearly';
export type HoroscopeCategoryName = 
  | 'love' 
  | 'career' 
  | 'health' 
  | 'finance' 
  | 'family' 
  | 'spirituality' 
  | 'creativity' 
  | 'social';

export interface HoroscopeFilter {
  period?: HoroscopePeriod;
  categories?: HoroscopeCategoryName[];
  intensity?: {
    min: number;
    max: number;
  };
  dateRange?: {
    start: string;
    end: string;
  };
}