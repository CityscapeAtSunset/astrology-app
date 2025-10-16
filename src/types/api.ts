export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: ApiError;
  message?: string;
  timestamp: string;
}

export interface ApiError {
  code: string;
  message: string;
  details?: any;
}

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Chart API types
export interface ChartCalculationRequest {
  date: string;
  time: string;
  location: {
    latitude: number;
    longitude: number;
    timezone: string;
  };
  houseSystem: string;
  chartType: string;
}

export interface ChartCalculationResponse {
  id: string;
  timestamp: string;
  planets: any[];
  houses: any[];
  aspects: any[];
  angles: any[];
}

// Location API types
export interface LocationSearchRequest {
  query: string;
  limit?: number;
}

export interface LocationSearchResponse {
  results: LocationResult[];
}

export interface LocationResult {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
  population?: number;
}

export interface TimezoneRequest {
  latitude: number;
  longitude: number;
}

export interface TimezoneResponse {
  timezone: string;
  offset: string;
  dst: boolean;
}

// Planetary positions API types
export interface PlanetaryPositionsRequest {
  date: string;
  timezone: string;
  planets?: string[];
}

export interface PlanetaryPositionsResponse {
  timestamp: string;
  planets: PlanetPosition[];
  moonPhase: MoonPhase;
}

export interface PlanetPosition {
  name: string;
  longitude: number;
  latitude: number;
  sign: string;
  speed: number;
  retrograde: boolean;
  house?: number;
}

export interface MoonPhase {
  name: string;
  phase: number; // 0-1, where 0 is new moon and 0.5 is full moon
  illumination: number; // 0-100%
  nextNewMoon: string;
  nextFullMoon: string;
}

// Transit API types
export interface TransitRequest {
  birthDate: string;
  birthTime: string;
  birthLocation: {
    name: string;
    country: string;
    latitude: number;
    longitude: number;
    timezone: string;
  };
  transitDate: string;
  houseSystem?: string;
}

export interface TransitResponse {
  birthChart: ChartCalculationResponse;
  transitChart: ChartCalculationResponse;
  transits: any[];
}

// Zodiac sign API types
export interface ZodiacSignRequest {
  date: string;
  timezone: string;
}

export interface ZodiacSignResponse {
  sunSign: {
    name: string;
    symbol: string;
    element: string;
    modality: string;
    ruler: string;
    startDegree: number;
    endDegree: number;
  };
}