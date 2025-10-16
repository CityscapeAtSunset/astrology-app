import { Chart, Planet, House, Aspect, ChartType, HouseSystem } from '@/types';

/**
 * Chart utility functions for calculations and transformations
 */

/**
 * Gets the zodiac sign for a given longitude
 */
export const getZodiacSign = (longitude: number): string => {
  const normalizedLongitude = ((longitude % 360) + 360) % 360;
  const signIndex = Math.floor(normalizedLongitude / 30);
  const signs = [
    'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
    'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'
  ];
  return signs[signIndex];
};

/**
 * Gets the element for a zodiac sign
 */
export const getElement = (sign: string): string => {
  const elements: Record<string, string> = {
    aries: 'fire',
    leo: 'fire',
    sagittarius: 'fire',
    taurus: 'earth',
    virgo: 'earth',
    capricorn: 'earth',
    gemini: 'air',
    libra: 'air',
    aquarius: 'air',
    cancer: 'water',
    scorpio: 'water',
    pisces: 'water',
  };
  return elements[sign] || '';
};

/**
 * Gets the quality for a zodiac sign
 */
export const getQuality = (sign: string): string => {
  const qualities: Record<string, string> = {
    aries: 'cardinal',
    cancer: 'cardinal',
    libra: 'cardinal',
    capricorn: 'cardinal',
    taurus: 'fixed',
    leo: 'fixed',
    scorpio: 'fixed',
    aquarius: 'fixed',
    gemini: 'mutable',
    virgo: 'mutable',
    sagittarius: 'mutable',
    pisces: 'mutable',
  };
  return qualities[sign] || '';
};

/**
 * Gets the ruling planet for a zodiac sign
 */
export const getRulingPlanet = (sign: string): string => {
  const rulers: Record<string, string> = {
    aries: 'mars',
    taurus: 'venus',
    gemini: 'mercury',
    cancer: 'moon',
    leo: 'sun',
    virgo: 'mercury',
    libra: 'venus',
    scorpio: 'pluto',
    sagittarius: 'jupiter',
    capricorn: 'saturn',
    aquarius: 'uranus',
    pisces: 'neptune',
  };
  return rulers[sign] || '';
};

/**
 * Gets the symbol for a zodiac sign
 */
export const getSignSymbol = (sign: string): string => {
  const symbols: Record<string, string> = {
    aries: '♈',
    taurus: '♉',
    gemini: '♊',
    cancer: '♋',
    leo: '♌',
    virgo: '♍',
    libra: '♎',
    scorpio: '♏',
    sagittarius: '♐',
    capricorn: '♑',
    aquarius: '♒',
    pisces: '♓',
  };
  return symbols[sign] || '';
};

/**
 * Gets the symbol for a planet
 */
export const getPlanetSymbol = (planet: string): string => {
  const symbols: Record<string, string> = {
    sun: '☉',
    moon: '☽',
    mercury: '☿',
    venus: '♀',
    mars: '♂',
    jupiter: '♃',
    saturn: '♄',
    uranus: '♅',
    neptune: '♆',
    pluto: '♇',
    northnode: '☊',
    southnode: '☋',
  };
  return symbols[planet] || '';
};

/**
 * Calculates the aspect between two planets
 */
export const calculateAspect = (planet1Longitude: number, planet2Longitude: number): { type: string; angle: number; orb: number } | null => {
  const angle = Math.abs(planet1Longitude - planet2Longitude);
  const normalizedAngle = angle > 180 ? 360 - angle : angle;
  
  const aspects = [
    { type: 'conjunction', angle: 0, maxOrb: 8 },
    { type: 'opposition', angle: 180, maxOrb: 8 },
    { type: 'trine', angle: 120, maxOrb: 8 },
    { type: 'square', angle: 90, maxOrb: 8 },
    { type: 'sextile', angle: 60, maxOrb: 6 },
    { type: 'quincunx', angle: 150, maxOrb: 3 },
    { type: 'semi-sextile', angle: 30, maxOrb: 2 },
  ];
  
  for (const aspect of aspects) {
    const orb = Math.abs(normalizedAngle - aspect.angle);
    if (orb <= aspect.maxOrb) {
      return {
        type: aspect.type,
        angle: normalizedAngle,
        orb,
      };
    }
  }
  
  return null;
};

/**
 * Gets all aspects between planets in a chart
 */
export const getAllAspects = (planets: Planet[]): Aspect[] => {
  const aspects: Aspect[] = [];
  
  for (let i = 0; i < planets.length; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      const planet1 = planets[i];
      const planet2 = planets[j];
      
      const aspectData = calculateAspect(planet1.longitude, planet2.longitude);
      
      if (aspectData) {
        aspects.push({
          id: `${planet1.id}-${planet2.id}`,
          planet1: planet1.id,
          planet2: planet2.id,
          type: aspectData.type as any,
          angle: aspectData.angle,
          orb: aspectData.orb,
          applying: false, // This would need more complex calculation
        });
      }
    }
  }
  
  return aspects;
};

/**
 * Finds which house a planet is in
 */
export const findPlanetHouse = (planet: Planet, houses: House[]): number => {
  let planetLong = planet.longitude;
  
  // Normalize to 0-360 range
  planetLong = ((planetLong % 360) + 360) % 360;
  
  for (let i = 0; i < houses.length; i++) {
    const house = houses[i];
    let houseCusp = house.cusp;
    let nextHouseCusp;
    
    // Normalize house cusp
    houseCusp = ((houseCusp % 360) + 360) % 360;
    
    // Get next house cusp (wrap around at the end)
    if (i < houses.length - 1) {
      nextHouseCusp = ((houses[i + 1].cusp % 360) + 360) % 360;
    } else {
      nextHouseCusp = ((houses[0].cusp % 360) + 360) % 360;
    }
    
    // Check if planet is in this house
    if (houseCusp < nextHouseCusp) {
      if (planetLong >= houseCusp && planetLong < nextHouseCusp) {
        return house.id;
      }
    } else {
      // House spans 0 degrees
      if (planetLong >= houseCusp || planetLong < nextHouseCusp) {
        return house.id;
      }
    }
  }
  
  return 1; // Default to first house if not found
};

/**
 * Gets the element distribution in a chart
 */
export const getElementDistribution = (planets: Planet[]): Record<string, number> => {
  const distribution = {
    fire: 0,
    earth: 0,
    air: 0,
    water: 0,
  };
  
  planets.forEach(planet => {
    const element = getElement(planet.sign);
    if (distribution[element as keyof typeof distribution] !== undefined) {
      distribution[element as keyof typeof distribution]++;
    }
  });
  
  return distribution;
};

/**
 * Gets the quality distribution in a chart
 */
export const getQualityDistribution = (planets: Planet[]): Record<string, number> => {
  const distribution = {
    cardinal: 0,
    fixed: 0,
    mutable: 0,
  };
  
  planets.forEach(planet => {
    const quality = getQuality(planet.sign);
    if (distribution[quality as keyof typeof distribution] !== undefined) {
      distribution[quality as keyof typeof distribution]++;
    }
  });
  
  return distribution;
};

/**
 * Calculates the dominant element in a chart
 */
export const getDominantElement = (planets: Planet[]): string => {
  const distribution = getElementDistribution(planets);
  let maxCount = 0;
  let dominantElement = '';
  
  Object.entries(distribution).forEach(([element, count]) => {
    if (count > maxCount) {
      maxCount = count;
      dominantElement = element;
    }
  });
  
  return dominantElement;
};

/**
 * Calculates the dominant quality in a chart
 */
export const getDominantQuality = (planets: Planet[]): string => {
  const distribution = getQualityDistribution(planets);
  let maxCount = 0;
  let dominantQuality = '';
  
  Object.entries(distribution).forEach(([quality, count]) => {
    if (count > maxCount) {
      maxCount = count;
      dominantQuality = quality;
    }
  });
  
  return dominantQuality;
};

/**
 * Formats a longitude value to degrees and minutes
 */
export const formatLongitude = (longitude: number): string => {
  const normalizedLongitude = ((longitude % 360) + 360) % 360;
  const degrees = Math.floor(normalizedLongitude);
  const minutes = Math.round((normalizedLongitude - degrees) * 60);
  const sign = getZodiacSign(normalizedLongitude);
  const symbol = getSignSymbol(sign);
  
  return `${degrees}°${minutes}' ${symbol} ${sign}`;
};

/**
 * Checks if a planet is retrograde
 */
export const isRetrograde = (planet: Planet): boolean => {
  return planet.retrograde;
};

/**
 * Gets the house system display name
 */
export const getHouseSystemName = (system: HouseSystem): string => {
  const names: Record<HouseSystem, string> = {
    placidus: 'Placidus',
    koch: 'Koch',
    regiomontanus: 'Regiomontanus',
    campanus: 'Campanus',
    equal: 'Equal',
    'whole-sign': 'Whole Sign',
  };
  return names[system] || system;
};

/**
 * Gets the chart type display name
 */
export const getChartTypeName = (type: ChartType): string => {
  const names: Record<ChartType, string> = {
    natal: 'Natal Chart',
    transit: 'Transit Chart',
    composite: 'Composite Chart',
    progressed: 'Progressed Chart',
    'solar-return': 'Solar Return',
    'lunar-return': 'Lunar Return',
  };
  return names[type] || type;
};