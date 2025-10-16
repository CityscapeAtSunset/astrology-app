import { describe, it, expect } from 'vitest';
import {
  getZodiacSign,
  getElement,
  getQuality,
  getRulingPlanet,
  getSignSymbol,
  getPlanetSymbol,
  calculateAspect,
  getAllAspects,
  findPlanetHouse,
  getElementDistribution,
  getQualityDistribution,
  getDominantElement,
  getDominantQuality,
  formatLongitude,
  isRetrograde,
  getHouseSystemName,
  getChartTypeName,
} from './chartUtils';

describe('chartUtils', () => {
  describe('getZodiacSign', () => {
    it('should return correct zodiac sign for given longitude', () => {
      expect(getZodiacSign(0)).toBe('aries');
      expect(getZodiacSign(30)).toBe('taurus');
      expect(getZodiacSign(60)).toBe('gemini');
      expect(getZodiacSign(90)).toBe('cancer');
      expect(getZodiacSign(120)).toBe('leo');
      expect(getZodiacSign(150)).toBe('virgo');
      expect(getZodiacSign(180)).toBe('libra');
      expect(getZodiacSign(210)).toBe('scorpio');
      expect(getZodiacSign(240)).toBe('sagittarius');
      expect(getZodiacSign(270)).toBe('capricorn');
      expect(getZodiacSign(300)).toBe('aquarius');
      expect(getZodiacSign(330)).toBe('pisces');
    });

    it('should handle edge cases', () => {
      expect(getZodiacSign(359.99)).toBe('pisces');
      expect(getZodiacSign(-10)).toBe('pisces');
      expect(getZodiacSign(370)).toBe('aries');
    });
  });

  describe('getElement', () => {
    it('should return correct element for zodiac signs', () => {
      expect(getElement('aries')).toBe('fire');
      expect(getElement('leo')).toBe('fire');
      expect(getElement('sagittarius')).toBe('fire');
      expect(getElement('taurus')).toBe('earth');
      expect(getElement('virgo')).toBe('earth');
      expect(getElement('capricorn')).toBe('earth');
      expect(getElement('gemini')).toBe('air');
      expect(getElement('libra')).toBe('air');
      expect(getElement('aquarius')).toBe('air');
      expect(getElement('cancer')).toBe('water');
      expect(getElement('scorpio')).toBe('water');
      expect(getElement('pisces')).toBe('water');
    });

    it('should return empty string for unknown sign', () => {
      expect(getElement('unknown')).toBe('');
    });
  });

  describe('getQuality', () => {
    it('should return correct quality for zodiac signs', () => {
      expect(getQuality('aries')).toBe('cardinal');
      expect(getQuality('cancer')).toBe('cardinal');
      expect(getQuality('libra')).toBe('cardinal');
      expect(getQuality('capricorn')).toBe('cardinal');
      expect(getQuality('taurus')).toBe('fixed');
      expect(getQuality('leo')).toBe('fixed');
      expect(getQuality('scorpio')).toBe('fixed');
      expect(getQuality('aquarius')).toBe('fixed');
      expect(getQuality('gemini')).toBe('mutable');
      expect(getQuality('virgo')).toBe('mutable');
      expect(getQuality('sagittarius')).toBe('mutable');
      expect(getQuality('pisces')).toBe('mutable');
    });

    it('should return empty string for unknown sign', () => {
      expect(getQuality('unknown')).toBe('');
    });
  });

  describe('getRulingPlanet', () => {
    it('should return correct ruling planet for zodiac signs', () => {
      expect(getRulingPlanet('aries')).toBe('mars');
      expect(getRulingPlanet('taurus')).toBe('venus');
      expect(getRulingPlanet('gemini')).toBe('mercury');
      expect(getRulingPlanet('cancer')).toBe('moon');
      expect(getRulingPlanet('leo')).toBe('sun');
      expect(getRulingPlanet('virgo')).toBe('mercury');
      expect(getRulingPlanet('libra')).toBe('venus');
      expect(getRulingPlanet('scorpio')).toBe('pluto');
      expect(getRulingPlanet('sagittarius')).toBe('jupiter');
      expect(getRulingPlanet('capricorn')).toBe('saturn');
      expect(getRulingPlanet('aquarius')).toBe('uranus');
      expect(getRulingPlanet('pisces')).toBe('neptune');
    });

    it('should return empty string for unknown sign', () => {
      expect(getRulingPlanet('unknown')).toBe('');
    });
  });

  describe('getSignSymbol', () => {
    it('should return correct symbol for zodiac signs', () => {
      expect(getSignSymbol('aries')).toBe('♈');
      expect(getSignSymbol('taurus')).toBe('♉');
      expect(getSignSymbol('gemini')).toBe('♊');
      expect(getSignSymbol('cancer')).toBe('♋');
      expect(getSignSymbol('leo')).toBe('♌');
      expect(getSignSymbol('virgo')).toBe('♍');
      expect(getSignSymbol('libra')).toBe('♎');
      expect(getSignSymbol('scorpio')).toBe('♏');
      expect(getSignSymbol('sagittarius')).toBe('♐');
      expect(getSignSymbol('capricorn')).toBe('♑');
      expect(getSignSymbol('aquarius')).toBe('♒');
      expect(getSignSymbol('pisces')).toBe('♓');
    });

    it('should return empty string for unknown sign', () => {
      expect(getSignSymbol('unknown')).toBe('');
    });
  });

  describe('getPlanetSymbol', () => {
    it('should return correct symbol for planets', () => {
      expect(getPlanetSymbol('sun')).toBe('☉');
      expect(getPlanetSymbol('moon')).toBe('☽');
      expect(getPlanetSymbol('mercury')).toBe('☿');
      expect(getPlanetSymbol('venus')).toBe('♀');
      expect(getPlanetSymbol('mars')).toBe('♂');
      expect(getPlanetSymbol('jupiter')).toBe('♃');
      expect(getPlanetSymbol('saturn')).toBe('♄');
      expect(getPlanetSymbol('uranus')).toBe('♅');
      expect(getPlanetSymbol('neptune')).toBe('♆');
      expect(getPlanetSymbol('pluto')).toBe('♇');
      expect(getPlanetSymbol('northnode')).toBe('☊');
      expect(getPlanetSymbol('southnode')).toBe('☋');
    });

    it('should return empty string for unknown planet', () => {
      expect(getPlanetSymbol('unknown')).toBe('');
    });
  });

  describe('calculateAspect', () => {
    it('should calculate conjunction', () => {
      const result = calculateAspect(10, 5);
      expect(result).toEqual({
        type: 'conjunction',
        angle: 5,
        orb: 5,
      });
    });

    it('should calculate opposition', () => {
      const result = calculateAspect(10, 190);
      expect(result).toEqual({
        type: 'opposition',
        angle: 180,
        orb: 0,
      });
    });

    it('should calculate trine', () => {
      const result = calculateAspect(10, 130);
      expect(result).toEqual({
        type: 'trine',
        angle: 120,
        orb: 0,
      });
    });

    it('should calculate square', () => {
      const result = calculateAspect(10, 100);
      expect(result).toEqual({
        type: 'square',
        angle: 90,
        orb: 0,
      });
    });

    it('should calculate sextile', () => {
      const result = calculateAspect(10, 70);
      expect(result).toEqual({
        type: 'sextile',
        angle: 60,
        orb: 0,
      });
    });

    it('should return null for no aspect', () => {
      const result = calculateAspect(10, 45);
      expect(result).toBeNull();
    });
  });

  describe('formatLongitude', () => {
    it('should format longitude correctly', () => {
      expect(formatLongitude(30.5)).toBe('30°30\' ♉ taurus');
      expect(formatLongitude(120.25)).toBe('120°15\' ♌ leo');
      expect(formatLongitude(0)).toBe('0°0\' ♈ aries');
      expect(formatLongitude(359.99)).toBe('359°59\' ♓ pisces');
    });
  });

  describe('isRetrograde', () => {
    it('should return retrograde status', () => {
      expect(isRetrograde({ retrograde: true } as any)).toBe(true);
      expect(isRetrograde({ retrograde: false } as any)).toBe(false);
    });
  });

  describe('getHouseSystemName', () => {
    it('should return display name for house systems', () => {
      expect(getHouseSystemName('placidus')).toBe('Placidus');
      expect(getHouseSystemName('koch')).toBe('Koch');
      expect(getHouseSystemName('regiomontanus')).toBe('Regiomontanus');
      expect(getHouseSystemName('campanus')).toBe('Campanus');
      expect(getHouseSystemName('equal')).toBe('Equal');
      expect(getHouseSystemName('whole-sign')).toBe('Whole Sign');
    });
  });

  describe('getChartTypeName', () => {
    it('should return display name for chart types', () => {
      expect(getChartTypeName('natal')).toBe('Natal Chart');
      expect(getChartTypeName('transit')).toBe('Transit Chart');
      expect(getChartTypeName('composite')).toBe('Composite Chart');
      expect(getChartTypeName('progressed')).toBe('Progressed Chart');
      expect(getChartTypeName('solar-return')).toBe('Solar Return');
      expect(getChartTypeName('lunar-return')).toBe('Lunar Return');
    });
  });
});