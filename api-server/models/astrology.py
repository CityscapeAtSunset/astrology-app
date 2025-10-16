from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
from enum import Enum


class ChartType(str, Enum):
    NATAL = "natal"
    TRANSIT = "transit"
    COMPOSITE = "composite"
    PROGRESSED = "progressed"
    SOLAR_RETURN = "solar-return"
    LUNAR_RETURN = "lunar-return"


class AspectType(str, Enum):
    CONJUNCTION = "conjunction"
    OPPOSITION = "opposition"
    TRINE = "trine"
    SQUARE = "square"
    SEXTILE = "sextile"
    QUINCUNX = "quincunx"
    SEMI_SEXTILE = "semi-sextile"


class HouseSystem(str, Enum):
    PLACIDUS = "placidus"
    KOCH = "koch"
    REGIOMONTANUS = "regiomontanus"
    CAMPANUS = "campanus"
    EQUAL = "equal"
    WHOLE_SIGN = "whole-sign"


class Location(BaseModel):
    name: str
    country: str
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    timezone: str


class Planet(BaseModel):
    id: str
    name: str
    symbol: str
    longitude: float = Field(..., ge=0, lt=360)
    latitude: float = Field(..., ge=-90, le=90)
    sign: str
    house: int = Field(..., ge=1, le=12)
    speed: float
    retrograde: bool


class House(BaseModel):
    id: int = Field(..., ge=1, le=12)
    cusp: float = Field(..., ge=0, lt=360)
    sign: str
    size: float = Field(..., gt=0)


class Aspect(BaseModel):
    id: str
    planet1: str
    planet2: str
    type: AspectType
    angle: float = Field(..., ge=0, lt=360)
    orb: float = Field(..., ge=0)
    applying: bool


class Angle(BaseModel):
    id: str
    name: str
    longitude: float = Field(..., ge=0, lt=360)
    sign: str
    house: int = Field(..., ge=1, le=12)


class Chart(BaseModel):
    id: str
    type: ChartType
    date: str
    time: str
    location: Location
    houseSystem: HouseSystem
    planets: List[Planet]
    houses: List[House]
    aspects: List[Aspect]
    angles: List[Angle]
    createdAt: datetime
    updatedAt: datetime


class ChartCalculationRequest(BaseModel):
    date: str = Field(..., description="Date in YYYY-MM-DD format")
    time: str = Field(..., description="Time in HH:MM format")
    location: Location
    houseSystem: HouseSystem = HouseSystem.PLACIDUS
    chartType: ChartType = ChartType.NATAL


class ChartCalculationResponse(BaseModel):
    id: str
    timestamp: datetime
    planets: List[Planet]
    houses: List[House]
    aspects: List[Aspect]
    angles: List[Angle]


class PlanetaryPosition(BaseModel):
    name: str
    longitude: float = Field(..., ge=0, lt=360)
    latitude: float = Field(..., ge=-90, le=90)
    sign: str
    speed: float
    retrograde: bool
    house: Optional[int] = Field(None, ge=1, le=12)


class MoonPhase(BaseModel):
    name: str
    phase: float = Field(..., ge=0, le=1)
    illumination: float = Field(..., ge=0, le=100)
    nextNewMoon: datetime
    nextFullMoon: datetime


class PlanetaryPositionsRequest(BaseModel):
    date: str = Field(..., description="Date in YYYY-MM-DD format")
    timezone: str
    planets: Optional[List[str]] = None


class PlanetaryPositionsResponse(BaseModel):
    timestamp: datetime
    planets: List[PlanetaryPosition]
    moonPhase: MoonPhase


class TransitRequest(BaseModel):
    birthDate: str = Field(..., description="Birth date in YYYY-MM-DD format")
    birthTime: str = Field(..., description="Birth time in HH:MM format")
    birthLocation: Location
    transitDate: str = Field(..., description="Transit date in YYYY-MM-DD format")
    houseSystem: HouseSystem = HouseSystem.PLACIDUS


class TransitResponse(BaseModel):
    birthChart: ChartCalculationResponse
    transitChart: ChartCalculationResponse
    transits: List[Aspect]


class ZodiacSign(BaseModel):
    name: str
    symbol: str
    element: str
    modality: str
    ruler: str
    startDegree: float = Field(..., ge=0, lt=360)
    endDegree: float = Field(..., ge=0, lt=360)


class ZodiacSignRequest(BaseModel):
    date: str = Field(..., description="Date in YYYY-MM-DD format")
    timezone: str


class ZodiacSignResponse(BaseModel):
    sunSign: ZodiacSign
    moonSign: ZodiacSign
    risingSign: Optional[ZodiacSign] = None


class ApiResponse(BaseModel):
    success: bool
    data: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    message: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class ApiError(BaseModel):
    code: str
    message: str
    details: Optional[Dict[str, Any]] = None