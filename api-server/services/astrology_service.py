import logging
from datetime import datetime
from typing import List, Dict, Optional, Tuple
from flatlib.datetime import Datetime
from flatlib.geopos import GeoPos
from flatlib.chart import Chart
from flatlib import const
from flatlib import aspects
from flatlib import object
from models.astrology import (
    Planet, House, Aspect, Angle, ChartCalculationResponse,
    PlanetaryPosition, MoonPhase, ZodiacSign, Location, HouseSystem
)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Map Flatlib house systems to our enum
HOUSE_SYSTEM_MAP = {
    HouseSystem.PLACIDUS: const.HOUSES_PLACIDUS,
    HouseSystem.KOCH: const.HOUSES_KOCH,
    HouseSystem.REGIOMONTANUS: const.HOUSES_REGIOMONTANUS,
    HouseSystem.CAMPANUS: const.HOUSES_CAMPANUS,
    HouseSystem.EQUAL: const.HOUSES_EQUAL,
    HouseSystem.WHOLE_SIGN: const.HOUSES_WHOLE_SIGN,
}

# Planet mapping
PLANET_MAP = {
    'sun': const.SUN,
    'moon': const.MOON,
    'mercury': const.MERCURY,
    'venus': const.VENUS,
    'mars': const.MARS,
    'jupiter': const.JUPITER,
    'saturn': const.SATURN,
    'uranus': const.URANUS,
    'neptune': const.NEPTUNE,
    'pluto': const.PLUTO,
    'chiron': const.CHIRON,
    'northnode': const.MEAN_NODE,
    'southnode': const.MEAN_APOGEE,
}

# Planet symbols
PLANET_SYMBOLS = {
    'sun': '☉',
    'moon': '☽',
    'mercury': '☿',
    'venus': '♀',
    'mars': '♂',
    'jupiter': '♃',
    'saturn': '♄',
    'uranus': '♅',
    'neptune': '♆',
    'pluto': '♇',
    'chiron': '⚷',
    'northnode': '☊',
    'southnode': '☋',
}

# Aspect mapping
ASPECT_MAP = {
    'conjunction': aspects.CONJUNCTION,
    'opposition': aspects.OPPOSITION,
    'trine': aspects.TRINE,
    'square': aspects.SQUARE,
    'sextile': aspects.SEXTILE,
    'quincunx': aspects.QUINCUNX,
    'semi-sextile': aspects.SEMISEXTILE,
}

# Zodiac signs
ZODIAC_SIGNS = [
    {'name': 'Aries', 'symbol': '♈', 'element': 'Fire', 'modality': 'Cardinal', 'ruler': 'Mars', 'startDegree': 0, 'endDegree': 30},
    {'name': 'Taurus', 'symbol': '♉', 'element': 'Earth', 'modality': 'Fixed', 'ruler': 'Venus', 'startDegree': 30, 'endDegree': 60},
    {'name': 'Gemini', 'symbol': '♊', 'element': 'Air', 'modality': 'Mutable', 'ruler': 'Mercury', 'startDegree': 60, 'endDegree': 90},
    {'name': 'Cancer', 'symbol': '♋', 'element': 'Water', 'modality': 'Cardinal', 'ruler': 'Moon', 'startDegree': 90, 'endDegree': 120},
    {'name': 'Leo', 'symbol': '♌', 'element': 'Fire', 'modality': 'Fixed', 'ruler': 'Sun', 'startDegree': 120, 'endDegree': 150},
    {'name': 'Virgo', 'symbol': '♍', 'element': 'Earth', 'modality': 'Mutable', 'ruler': 'Mercury', 'startDegree': 150, 'endDegree': 180},
    {'name': 'Libra', 'symbol': '♎', 'element': 'Air', 'modality': 'Cardinal', 'ruler': 'Venus', 'startDegree': 180, 'endDegree': 210},
    {'name': 'Scorpio', 'symbol': '♏', 'element': 'Water', 'modality': 'Fixed', 'ruler': 'Pluto', 'startDegree': 210, 'endDegree': 240},
    {'name': 'Sagittarius', 'symbol': '♐', 'element': 'Fire', 'modality': 'Mutable', 'ruler': 'Jupiter', 'startDegree': 240, 'endDegree': 270},
    {'name': 'Capricorn', 'symbol': '♑', 'element': 'Earth', 'modality': 'Cardinal', 'ruler': 'Saturn', 'startDegree': 270, 'endDegree': 300},
    {'name': 'Aquarius', 'symbol': '♒', 'element': 'Air', 'modality': 'Fixed', 'ruler': 'Saturn', 'startDegree': 300, 'endDegree': 330},
    {'name': 'Pisces', 'symbol': '♓', 'element': 'Water', 'modality': 'Mutable', 'ruler': 'Jupiter', 'startDegree': 330, 'endDegree': 360},
]

def get_zodiac_sign(longitude: float) -> str:
    """Get zodiac sign from longitude."""
    for sign in ZODIAC_SIGNS:
        if sign['startDegree'] <= longitude < sign['endDegree']:
            return sign['name']
    return 'Aries'  # Default

def get_zodiac_sign_info(sign_name: str) -> Optional[Dict]:
    """Get zodiac sign information."""
    for sign in ZODIAC_SIGNS:
        if sign['name'] == sign_name:
            return sign
    return None

class AstrologyService:
    """Service for astrology calculations using Flatlib."""
    
    def __init__(self):
        logger.info("AstrologyService initialized")
    
    def calculate_chart(
        self, 
        date: str, 
        time: str, 
        location: Location, 
        house_system: HouseSystem = HouseSystem.PLACIDUS
    ) -> ChartCalculationResponse:
        """
        Calculate a complete birth chart.
        
        Args:
            date: Date in YYYY-MM-DD format
            time: Time in HH:MM format
            location: Location object
            house_system: House system to use
            
        Returns:
            ChartCalculationResponse with all chart data
        """
        try:
            # Parse date and time
            dt = datetime.strptime(f"{date} {time}", "%Y-%m-%d %H:%M")
            
            # Create Flatlib datetime object
            flatlib_dt = Datetime(dt.year, dt.month, dt.day, dt.hour, dt.minute)
            
            # Create Flatlib geopos object
            flatlib_pos = GeoPos(location.latitude, location.longitude)
            
            # Create chart
            chart = Chart(flatlib_dt, flatlib_pos, hsys=HOUSE_SYSTEM_MAP[house_system])
            
            # Calculate planets
            planets = self._calculate_planets(chart)
            
            # Calculate houses
            houses = self._calculate_houses(chart)
            
            # Calculate aspects
            aspects_list = self._calculate_aspects(chart, planets)
            
            # Calculate angles (Ascendant, MC, etc.)
            angles = self._calculate_angles(chart)
            
            # Create response
            response = ChartCalculationResponse(
                id=f"chart_{datetime.now().isoformat()}",
                timestamp=datetime.utcnow(),
                planets=planets,
                houses=houses,
                aspects=aspects_list,
                angles=angles
            )
            
            logger.info(f"Chart calculated successfully for {date} {time} at {location.name}")
            return response
            
        except Exception as e:
            logger.error(f"Error calculating chart: {str(e)}")
            raise
    
    def _calculate_planets(self, chart: Chart) -> List[Planet]:
        """Calculate planetary positions."""
        planets = []
        
        for planet_name, planet_id in PLANET_MAP.items():
            try:
                obj = chart.get(planet_id)
                if obj:
                    # Determine which house the planet is in
                    house_num = self._get_house_number(chart, obj.lon)
                    
                    planet = Planet(
                        id=planet_name,
                        name=planet_name.capitalize(),
                        symbol=PLANET_SYMBOLS.get(planet_name, '?'),
                        longitude=obj.lon,
                        latitude=obj.lat,
                        sign=get_zodiac_sign(obj.lon),
                        house=house_num,
                        speed=obj.speedlon,
                        retrograde=obj.isretrograde()
                    )
                    planets.append(planet)
            except Exception as e:
                logger.warning(f"Error calculating planet {planet_name}: {str(e)}")
                continue
        
        return planets
    
    def _calculate_houses(self, chart: Chart) -> List[House]:
        """Calculate house positions."""
        houses = []
        
        for i in range(1, 13):
            try:
                house_obj = chart.get(const.HOUSE1 + i - 1)  # HOUSE1, HOUSE2, etc.
                if house_obj:
                    house = House(
                        id=i,
                        cusp=house_obj.lon,
                        sign=get_zodiac_sign(house_obj.lon),
                        size=0  # Will calculate later if needed
                    )
                    houses.append(house)
            except Exception as e:
                logger.warning(f"Error calculating house {i}: {str(e)}")
                continue
        
        # Calculate house sizes
        for i in range(len(houses)):
            next_i = (i + 1) % len(houses)
            size = (houses[next_i].cusp - houses[i].cusp) % 360
            if size == 0:
                size = 30  # Default size for equal house systems
            houses[i].size = size
        
        return houses
    
    def _calculate_aspects(self, chart: Chart, planets: List[Planet]) -> List[Aspect]:
        """Calculate aspects between planets."""
        aspects_list = []
        
        # Create a mapping of planet names to their objects
        planet_objs = {}
        for planet in planets:
            planet_id = PLANET_MAP.get(planet.id.lower())
            if planet_id:
                obj = chart.get(planet_id)
                if obj:
                    planet_objs[planet.id] = obj
        
        # Calculate aspects between all planet pairs
        for planet1_name, obj1 in planet_objs.items():
            for planet2_name, obj2 in planet_objs.items():
                if planet1_name >= planet2_name:  # Avoid duplicate pairs and self-aspects
                    continue
                
                # Check all aspect types
                for aspect_name, aspect_type in ASPECT_MAP.items():
                    try:
                        aspect_obj = aspects.getAspect(obj1, obj2, aspect_type)
                        if aspect_obj and aspect_obj.active:
                            aspect = Aspect(
                                id=f"{planet1_name}_{planet2_name}_{aspect_name}",
                                planet1=planet1_name,
                                planet2=planet2_name,
                                type=aspect_name,
                                angle=aspect_obj.orb,
                                orb=abs(aspect_obj.orb),
                                applying=aspect_obj.applying
                            )
                            aspects_list.append(aspect)
                    except Exception as e:
                        logger.warning(f"Error calculating aspect {planet1_name}-{planet2_name}-{aspect_name}: {str(e)}")
                        continue
        
        return aspects_list
    
    def _calculate_angles(self, chart: Chart) -> List[Angle]:
        """Calculate angles (Ascendant, MC, Descendant, IC)."""
        angles = []
        
        try:
            # Ascendant
            asc = chart.get(const.ASC)
            if asc:
                asc_house = self._get_house_number(chart, asc.lon)
                angles.append(Angle(
                    id="ascendant",
                    name="Ascendant",
                    longitude=asc.lon,
                    sign=get_zodiac_sign(asc.lon),
                    house=asc_house
                ))
            
            # Midheaven (MC)
            mc = chart.get(const.MC)
            if mc:
                mc_house = self._get_house_number(chart, mc.lon)
                angles.append(Angle(
                    id="midheaven",
                    name="Midheaven",
                    longitude=mc.lon,
                    sign=get_zodiac_sign(mc.lon),
                    house=mc_house
                ))
            
            # Descendant
            desc = chart.get(const.DSC)
            if desc:
                desc_house = self._get_house_number(chart, desc.lon)
                angles.append(Angle(
                    id="descendant",
                    name="Descendant",
                    longitude=desc.lon,
                    sign=get_zodiac_sign(desc.lon),
                    house=desc_house
                ))
            
            # Imum Coeli (IC)
            ic = chart.get(const.IC)
            if ic:
                ic_house = self._get_house_number(chart, ic.lon)
                angles.append(Angle(
                    id="imum_coeli",
                    name="Imum Coeli",
                    longitude=ic.lon,
                    sign=get_zodiac_sign(ic.lon),
                    house=ic_house
                ))
        except Exception as e:
            logger.warning(f"Error calculating angles: {str(e)}")
        
        return angles
    
    def _get_house_number(self, chart: Chart, longitude: float) -> int:
        """Determine which house a longitude falls in."""
        try:
            for i in range(1, 13):
                house_obj = chart.get(const.HOUSE1 + i - 1)
                if house_obj:
                    next_i = i % 12 + 1
                    next_house_obj = chart.get(const.HOUSE1 + next_i - 1)
                    
                    if next_house_obj:
                        if house_obj.lon <= next_house_obj.lon:
                            if house_obj.lon <= longitude < next_house_obj.lon:
                                return i
                        else:  # Crossing 0 degrees
                            if longitude >= house_obj.lon or longitude < next_house_obj.lon:
                                return i
            return 1  # Default
        except Exception as e:
            logger.warning(f"Error determining house for longitude {longitude}: {str(e)}")
            return 1
    
    def get_planetary_positions(self, date: str, timezone: str, planets: Optional[List[str]] = None) -> List[PlanetaryPosition]:
        """
        Get planetary positions for a specific date.
        
        Args:
            date: Date in YYYY-MM-DD format
            timezone: Timezone string
            planets: List of planet names to calculate (optional)
            
        Returns:
            List of planetary positions
        """
        try:
            # Default to all planets if not specified
            if planets is None:
                planets = list(PLANET_MAP.keys())
            
            # Parse date
            dt = datetime.strptime(date, "%Y-%m-%d")
            
            # Create Flatlib datetime object (noon for simplicity)
            flatlib_dt = Datetime(dt.year, dt.month, dt.day, 12, 0)
            
            # Create Flatlib geopos object (Greenwich for simplicity)
            flatlib_pos = GeoPos(51.4778, -0.0015)
            
            # Create chart
            chart = Chart(flatlib_dt, flatlib_pos)
            
            positions = []
            for planet_name in planets:
                if planet_name.lower() in PLANET_MAP:
                    planet_id = PLANET_MAP[planet_name.lower()]
                    obj = chart.get(planet_id)
                    
                    if obj:
                        position = PlanetaryPosition(
                            name=planet_name.capitalize(),
                            longitude=obj.lon,
                            latitude=obj.lat,
                            sign=get_zodiac_sign(obj.lon),
                            speed=obj.speedlon,
                            retrograde=obj.isretrograde()
                        )
                        positions.append(position)
            
            return positions
            
        except Exception as e:
            logger.error(f"Error calculating planetary positions: {str(e)}")
            raise
    
    def get_moon_phase(self, date: str) -> MoonPhase:
        """
        Get moon phase information for a specific date.
        
        Args:
            date: Date in YYYY-MM-DD format
            
        Returns:
            MoonPhase object
        """
        try:
            # Parse date
            dt = datetime.strptime(date, "%Y-%m-%d")
            
            # Create Flatlib datetime object (noon for simplicity)
            flatlib_dt = Datetime(dt.year, dt.month, dt.day, 12, 0)
            
            # Create Flatlib geopos object (Greenwich for simplicity)
            flatlib_pos = GeoPos(51.4778, -0.0015)
            
            # Create chart
            chart = Chart(flatlib_dt, flatlib_pos)
            
            # Get Sun and Moon
            sun = chart.get(const.SUN)
            moon = chart.get(const.MOON)
            
            if not sun or not moon:
                raise ValueError("Could not calculate Sun or Moon position")
            
            # Calculate moon phase (0-1, where 0 is new moon and 0.5 is full moon)
            phase = ((moon.lon - sun.lon) % 360) / 360
            
            # Calculate illumination (0-100%)
            illumination = 100 * (1 - abs(2 * phase - 1))
            
            # Determine phase name
            if phase < 0.03 or phase > 0.97:
                phase_name = "New Moon"
            elif 0.03 <= phase < 0.22:
                phase_name = "Waxing Crescent"
            elif 0.22 <= phase < 0.28:
                phase_name = "First Quarter"
            elif 0.28 <= phase < 0.47:
                phase_name = "Waxing Gibbous"
            elif 0.47 <= phase < 0.53:
                phase_name = "Full Moon"
            elif 0.53 <= phase < 0.72:
                phase_name = "Waning Gibbous"
            elif 0.72 <= phase < 0.78:
                phase_name = "Last Quarter"
            else:
                phase_name = "Waning Crescent"
            
            # Calculate next new and full moon (simplified)
            # This is a simplified calculation - for accuracy, use astronomical algorithms
            days_to_new = (1 - phase) * 29.53
            days_to_full = (0.5 - phase) % 1 * 29.53
            
            next_new_moon = datetime(dt.year, dt.month, dt.day) + datetime.timedelta(days=days_to_new)
            next_full_moon = datetime(dt.year, dt.month, dt.day) + datetime.timedelta(days=days_to_full)
            
            return MoonPhase(
                name=phase_name,
                phase=phase,
                illumination=illumination,
                nextNewMoon=next_new_moon,
                nextFullMoon=next_full_moon
            )
            
        except Exception as e:
            logger.error(f"Error calculating moon phase: {str(e)}")
            raise
    
    def get_zodiac_sign(self, date: str, timezone: str) -> ZodiacSign:
        """
        Get zodiac sign for a specific date.
        
        Args:
            date: Date in YYYY-MM-DD format
            timezone: Timezone string
            
        Returns:
            ZodiacSign object
        """
        try:
            # Parse date
            dt = datetime.strptime(date, "%Y-%m-%d")
            
            # Create Flatlib datetime object (noon for simplicity)
            flatlib_dt = Datetime(dt.year, dt.month, dt.day, 12, 0)
            
            # Create Flatlib geopos object (Greenwich for simplicity)
            flatlib_pos = GeoPos(51.4778, -0.0015)
            
            # Create chart
            chart = Chart(flatlib_dt, flatlib_pos)
            
            # Get Sun position
            sun = chart.get(const.SUN)
            if not sun:
                raise ValueError("Could not calculate Sun position")
            
            sign_name = get_zodiac_sign(sun.lon)
            sign_info = get_zodiac_sign_info(sign_name)
            
            if not sign_info:
                raise ValueError(f"Could not find zodiac sign info for {sign_name}")
            
            return ZodiacSign(
                name=sign_info['name'],
                symbol=sign_info['symbol'],
                element=sign_info['element'],
                modality=sign_info['modality'],
                ruler=sign_info['ruler'],
                startDegree=sign_info['startDegree'],
                endDegree=sign_info['endDegree']
            )
            
        except Exception as e:
            logger.error(f"Error calculating zodiac sign: {str(e)}")
            raise