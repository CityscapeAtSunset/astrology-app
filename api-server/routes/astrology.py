from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
import logging
from datetime import datetime
import uuid

from models.astrology import (
    ChartCalculationRequest, ChartCalculationResponse, PlanetaryPositionsRequest,
    PlanetaryPositionsResponse, TransitRequest, TransitResponse,
    ZodiacSignRequest, ZodiacSignResponse, ApiResponse
)
from services.astrology_service import AstrologyService

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

router = APIRouter()

# Dependency to get the astrology service
def get_astrology_service():
    return AstrologyService()

@router.post("/calculate", response_model=ApiResponse)
async def calculate_chart(
    request: ChartCalculationRequest,
    service: AstrologyService = Depends(get_astrology_service)
):
    """
    Calculate a complete birth chart based on date, time, and location.
    """
    try:
        logger.info(f"Calculating chart for {request.date} {request.time} at {request.location.name}")
        
        # Calculate the chart
        chart = service.calculate_chart(
            date=request.date,
            time=request.time,
            location=request.location,
            house_system=request.houseSystem
        )
        
        # Return the response
        return ApiResponse(
            success=True,
            data={
                "id": chart.id,
                "timestamp": chart.timestamp.isoformat(),
                "planets": [planet.dict() for planet in chart.planets],
                "houses": [house.dict() for house in chart.houses],
                "aspects": [aspect.dict() for aspect in chart.aspects],
                "angles": [angle.dict() for angle in chart.angles]
            },
            message="Chart calculated successfully",
            timestamp=datetime.utcnow()
        )
        
    except Exception as e:
        logger.error(f"Error calculating chart: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error calculating chart: {str(e)}")

@router.post("/planetary-positions", response_model=ApiResponse)
async def get_planetary_positions(
    request: PlanetaryPositionsRequest,
    service: AstrologyService = Depends(get_astrology_service)
):
    """
    Get planetary positions for a specific date.
    """
    try:
        logger.info(f"Getting planetary positions for {request.date}")
        
        # Get planetary positions
        positions = service.get_planetary_positions(
            date=request.date,
            timezone=request.timezone,
            planets=request.planets
        )
        
        # Get moon phase
        moon_phase = service.get_moon_phase(request.date)
        
        # Return the response
        return ApiResponse(
            success=True,
            data={
                "timestamp": datetime.utcnow().isoformat(),
                "planets": [position.dict() for position in positions],
                "moonPhase": moon_phase.dict()
            },
            message="Planetary positions retrieved successfully",
            timestamp=datetime.utcnow()
        )
        
    except Exception as e:
        logger.error(f"Error getting planetary positions: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error getting planetary positions: {str(e)}")

@router.post("/transits", response_model=ApiResponse)
async def calculate_transits(
    request: TransitRequest,
    service: AstrologyService = Depends(get_astrology_service)
):
    """
    Calculate transits for a specific date based on a birth chart.
    """
    try:
        logger.info(f"Calculating transits for {request.transitDate} based on birth chart from {request.birthDate}")
        
        # Calculate birth chart
        birth_chart = service.calculate_chart(
            date=request.birthDate,
            time=request.birthTime,
            location=request.birthLocation,
            house_system=request.houseSystem
        )
        
        # Calculate transit chart
        transit_chart = service.calculate_chart(
            date=request.transitDate,
            time=request.birthTime,  # Use same time for comparison
            location=request.birthLocation,  # Use same location for comparison
            house_system=request.houseSystem
        )
        
        # Calculate transits (aspects between transit planets and birth chart planets)
        transits = []
        
        # This is a simplified implementation - in a real application, you would
        # calculate aspects between transit planets and birth chart planets
        for transit_planet in transit_chart.planets:
            for birth_planet in birth_chart.planets:
                # Check if there's an aspect between these planets
                for aspect in transit_chart.aspects:
                    if (aspect.planet1 == transit_planet.id and aspect.planet2 == birth_planet.id) or \
                       (aspect.planet1 == birth_planet.id and aspect.planet2 == transit_planet.id):
                        transits.append(aspect.dict())
                        break
        
        # Return the response
        return ApiResponse(
            success=True,
            data={
                "birthChart": {
                    "id": birth_chart.id,
                    "timestamp": birth_chart.timestamp.isoformat(),
                    "planets": [planet.dict() for planet in birth_chart.planets],
                    "houses": [house.dict() for house in birth_chart.houses],
                    "aspects": [aspect.dict() for aspect in birth_chart.aspects],
                    "angles": [angle.dict() for angle in birth_chart.angles]
                },
                "transitChart": {
                    "id": transit_chart.id,
                    "timestamp": transit_chart.timestamp.isoformat(),
                    "planets": [planet.dict() for planet in transit_chart.planets],
                    "houses": [house.dict() for house in transit_chart.houses],
                    "aspects": [aspect.dict() for aspect in transit_chart.aspects],
                    "angles": [angle.dict() for angle in transit_chart.angles]
                },
                "transits": transits
            },
            message="Transits calculated successfully",
            timestamp=datetime.utcnow()
        )
        
    except Exception as e:
        logger.error(f"Error calculating transits: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error calculating transits: {str(e)}")

@router.post("/zodiac-sign", response_model=ApiResponse)
async def get_zodiac_sign(
    request: ZodiacSignRequest,
    service: AstrologyService = Depends(get_astrology_service)
):
    """
    Get zodiac sign information for a specific date.
    """
    try:
        logger.info(f"Getting zodiac sign for {request.date}")
        
        # Get zodiac sign
        sun_sign = service.get_zodiac_sign(
            date=request.date,
            timezone=request.timezone
        )
        
        # Return the response
        return ApiResponse(
            success=True,
            data={
                "sunSign": sun_sign.dict()
            },
            message="Zodiac sign retrieved successfully",
            timestamp=datetime.utcnow()
        )
        
    except Exception as e:
        logger.error(f"Error getting zodiac sign: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error getting zodiac sign: {str(e)}")

@router.get("/aspects", response_model=ApiResponse)
async def get_aspect_information():
    """
    Get information about different aspect types.
    """
    try:
        aspect_info = [
            {
                "name": "conjunction",
                "angle": 0,
                "orb": 8,
                "description": "Planets in the same sign, combining their energies"
            },
            {
                "name": "opposition",
                "angle": 180,
                "orb": 8,
                "description": "Planets in opposite signs, creating tension and balance"
            },
            {
                "name": "trine",
                "angle": 120,
                "orb": 8,
                "description": "Planets in harmonious elements, creating ease and flow"
            },
            {
                "name": "square",
                "angle": 90,
                "orb": 8,
                "description": "Planets in challenging relationship, creating growth through conflict"
            },
            {
                "name": "sextile",
                "angle": 60,
                "orb": 6,
                "description": "Planets in compatible elements, creating opportunities"
            },
            {
                "name": "quincunx",
                "angle": 150,
                "orb": 3,
                "description": "Planets in uncomfortable relationship, requiring adjustment"
            },
            {
                "name": "semi-sextile",
                "angle": 30,
                "orb": 2,
                "description": "Planets in adjacent signs, creating subtle connections"
            }
        ]
        
        return ApiResponse(
            success=True,
            data={
                "aspects": aspect_info
            },
            message="Aspect information retrieved successfully",
            timestamp=datetime.utcnow()
        )
        
    except Exception as e:
        logger.error(f"Error getting aspect information: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error getting aspect information: {str(e)}")

@router.get("/house-systems", response_model=ApiResponse)
async def get_house_systems():
    """
    Get information about different house systems.
    """
    try:
        house_system_info = [
            {
                "name": "placidus",
                "description": "Most commonly used house system in Western astrology",
                "strengths": "Accurate for most latitudes, widely accepted"
            },
            {
                "name": "koch",
                "description": "Time-based house system",
                "strengths": "Good for psychological interpretation"
            },
            {
                "name": "regiomontanus",
                "description": "Based on celestial equator",
                "strengths": "Good for predictive work"
            },
            {
                "name": "campanus",
                "description": "Based on prime vertical",
                "strengths": "Good for mundane astrology"
            },
            {
                "name": "equal",
                "description": "Equal 30-degree houses",
                "strengths": "Simple, houses align with zodiac signs"
            },
            {
                "name": "whole-sign",
                "description": "Each house is an entire sign",
                "strengths": "Ancient system, good for beginners"
            }
        ]
        
        return ApiResponse(
            success=True,
            data={
                "houseSystems": house_system_info
            },
            message="House system information retrieved successfully",
            timestamp=datetime.utcnow()
        )
        
    except Exception as e:
        logger.error(f"Error getting house system information: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error getting house system information: {str(e)}")