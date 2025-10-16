import pytest
from datetime import datetime
from services.astrology_service import AstrologyService, get_zodiac_sign, get_zodiac_sign_info
from models.astrology import Location, HouseSystem

@pytest.fixture
def astrology_service():
    return AstrologyService()

@pytest.fixture
def sample_location():
    return Location(
        name="New York",
        country="United States",
        latitude=40.7128,
        longitude=-74.0060,
        timezone="America/New_York"
    )

class TestAstrologyService:
    def test_init(self, astrology_service):
        assert astrology_service is not None

    def test_calculate_chart(self, astrology_service, sample_location):
        result = astrology_service.calculate_chart(
            date="1990-01-01",
            time="12:00",
            location=sample_location,
            house_system=HouseSystem.PLACIDUS
        )
        
        assert result is not None
        assert result.id is not None
        assert result.timestamp is not None
        assert len(result.planets) > 0
        assert len(result.houses) == 12
        assert len(result.angles) > 0

    def test_calculate_chart_different_house_systems(self, astrology_service, sample_location):
        for house_system in HouseSystem:
            result = astrology_service.calculate_chart(
                date="1990-01-01",
                time="12:00",
                location=sample_location,
                house_system=house_system
            )
            assert result is not None
            assert len(result.houses) == 12

    def test_calculate_planets(self, astrology_service, sample_location):
        result = astrology_service.calculate_chart(
            date="1990-01-01",
            time="12:00",
            location=sample_location
        )
        
        planets = result.planets
        
        # Check that we have the expected planets
        planet_ids = [p.id for p in planets]
        expected_planets = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto']
        
        for expected_planet in expected_planets:
            assert expected_planet in planet_ids
        
        # Check planet properties
        for planet in planets:
            assert 0 <= planet.longitude < 360
            assert -90 <= planet.latitude <= 90
            assert planet.sign in [
                'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
                'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'
            ]
            assert 1 <= planet.house <= 12
            assert isinstance(planet.retrograde, bool)

    def test_calculate_houses(self, astrology_service, sample_location):
        result = astrology_service.calculate_chart(
            date="1990-01-01",
            time="12:00",
            location=sample_location
        )
        
        houses = result.houses
        
        assert len(houses) == 12
        
        for i, house in enumerate(houses):
            assert house.id == i + 1
            assert 0 <= house.cusp < 360
            assert house.sign in [
                'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
                'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'
            ]
            assert house.size > 0

    def test_calculate_aspects(self, astrology_service, sample_location):
        result = astrology_service.calculate_chart(
            date="1990-01-01",
            time="12:00",
            location=sample_location
        )
        
        aspects = result.aspects
        
        # Should have some aspects
        assert len(aspects) > 0
        
        # Check aspect properties
        for aspect in aspects:
            assert aspect.id is not None
            assert aspect.planet1 in aspect.id
            assert aspect.planet2 in aspect.id
            assert aspect.type in [
                'conjunction', 'opposition', 'trine', 'square', 
                'sextile', 'quincunx', 'semi-sextile'
            ]
            assert 0 <= aspect.angle < 360
            assert aspect.orb >= 0
            assert isinstance(aspect.applying, bool)

    def test_calculate_angles(self, astrology_service, sample_location):
        result = astrology_service.calculate_chart(
            date="1990-01-01",
            time="12:00",
            location=sample_location
        )
        
        angles = result.angles
        
        # Should have at least the main angles
        angle_ids = [a.id for a in angles]
        expected_angles = ['ascendant', 'midheaven', 'descendant', 'imum_coeli']
        
        for expected_angle in expected_angles:
            assert expected_angle in angle_ids
        
        # Check angle properties
        for angle in angles:
            assert angle.id is not None
            assert angle.name is not None
            assert 0 <= angle.longitude < 360
            assert angle.sign in [
                'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
                'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'
            ]
            assert 1 <= angle.house <= 12

    def test_get_planetary_positions(self, astrology_service):
        result = astrology_service.get_planetary_positions(
            date="2023-01-01",
            timezone="America/New_York"
        )
        
        assert len(result) > 0
        
        for position in result:
            assert position.name is not None
            assert 0 <= position.longitude < 360
            assert -90 <= position.latitude <= 90
            assert position.sign in [
                'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
                'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'
            ]
            assert isinstance(position.retrograde, bool)

    def test_get_moon_phase(self, astrology_service):
        result = astrology_service.get_moon_phase("2023-01-01")
        
        assert result.name is not None
        assert 0 <= result.phase <= 1
        assert 0 <= result.illumination <= 100
        assert result.nextNewMoon is not None
        assert result.nextFullMoon is not None

    def test_get_zodiac_sign(self, astrology_service):
        result = astrology_service.get_zodiac_sign("2023-01-01", "America/New_York")
        
        assert result.name is not None
        assert result.symbol is not None
        assert result.element in ['fire', 'earth', 'air', 'water']
        assert result.modality in ['cardinal', 'fixed', 'mutable']
        assert result.ruler is not None
        assert 0 <= result.startDegree < 360
        assert 0 <= result.endDegree <= 360

class TestUtilityFunctions:
    def test_get_zodiac_sign(self):
        assert get_zodiac_sign(0) == 'aries'
        assert get_zodiac_sign(30) == 'taurus'
        assert get_zodiac_sign(60) == 'gemini'
        assert get_zodiac_sign(90) == 'cancer'
        assert get_zodiac_sign(120) == 'leo'
        assert get_zodiac_sign(150) == 'virgo'
        assert get_zodiac_sign(180) == 'libra'
        assert get_zodiac_sign(210) == 'scorpio'
        assert get_zodiac_sign(240) == 'sagittarius'
        assert get_zodiac_sign(270) == 'capricorn'
        assert get_zodiac_sign(300) == 'aquarius'
        assert get_zodiac_sign(330) == 'pisces'
        
        # Test edge cases
        assert get_zodiac_sign(359.99) == 'pisces'
        assert get_zodiac_sign(-10) == 'pisces'

    def test_get_zodiac_sign_info(self):
        aries_info = get_zodiac_sign_info('aries')
        assert aries_info is not None
        assert aries_info['name'] == 'aries'
        assert aries_info['symbol'] == '♈'
        assert aries_info['element'] == 'Fire'
        assert aries_info['modality'] == 'Cardinal'
        assert aries_info['ruler'] == 'Mars'
        
        # Test unknown sign
        unknown_info = get_zodiac_sign_info('unknown')
        assert unknown_info is None