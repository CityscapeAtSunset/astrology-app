export interface Planet {
  id: string;
  name: string;
  symbol: string;
  longitude: number;
  latitude: number;
  sign: string;
  house: number;
  speed: number;
  retrograde: boolean;
}

export interface House {
  id: number;
  cusp: number;
  sign: string;
  size: number;
}

export interface Aspect {
  id: string;
  planet1: string;
  planet2: string;
  type: AspectType;
  angle: number;
  orb: number;
  applying: boolean;
}

export interface Angle {
  id: string;
  name: string;
  longitude: number;
  sign: string;
  house: number;
}

export interface Chart {
  id: string;
  type: ChartType;
  date: string;
  time: string;
  location: Location;
  houseSystem: string;
  planets: Planet[];
  houses: House[];
  aspects: Aspect[];
  angles: Angle[];
  createdAt: string;
  updatedAt: string;
}

export interface Location {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export type ChartType = 'natal' | 'transit' | 'composite' | 'progressed' | 'solar-return' | 'lunar-return';
export type AspectType = 'conjunction' | 'opposition' | 'trine' | 'square' | 'sextile' | 'quincunx' | 'semi-sextile';
export type HouseSystem = 'placidus' | 'koch' | 'regiomontanus' | 'campanus' | 'equal' | 'whole-sign';