from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
import logging
from datetime import datetime
import requests

from models.astrology import Location, ApiResponse

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

router = APIRouter()

# Simple location data for demonstration
# In a real application, you would use a proper geocoding service
LOCATION_DATA = [
    {
        "name": "New York",
        "country": "United States",
        "latitude": 40.7128,
        "longitude": -74.0060,
        "timezone": "America/New_York",
        "population": 8336817
    },
    {
        "name": "Los Angeles",
        "country": "United States",
        "latitude": 34.0522,
        "longitude": -118.2437,
        "timezone": "America/Los_Angeles",
        "population": 3979576
    },
    {
        "name": "Chicago",
        "country": "United States",
        "latitude": 41.8781,
        "longitude": -87.6298,
        "timezone": "America/Chicago",
        "population": 2693976
    },
    {
        "name": "Houston",
        "country": "United States",
        "latitude": 29.7604,
        "longitude": -95.3698,
        "timezone": "America/Chicago",
        "population": 2320268
    },
    {
        "name": "Phoenix",
        "country": "United States",
        "latitude": 33.4484,
        "longitude": -112.0740,
        "timezone": "America/Phoenix",
        "population": 1680992
    },
    {
        "name": "London",
        "country": "United Kingdom",
        "latitude": 51.5074,
        "longitude": -0.1278,
        "timezone": "Europe/London",
        "population": 9002488
    },
    {
        "name": "Paris",
        "country": "France",
        "latitude": 48.8566,
        "longitude": 2.3522,
        "timezone": "Europe/Paris",
        "population": 2140526
    },
    {
        "name": "Tokyo",
        "country": "Japan",
        "latitude": 35.6762,
        "longitude": 139.6503,
        "timezone": "Asia/Tokyo",
        "population": 13960000
    },
    {
        "name": "Sydney",
        "country": "Australia",
        "latitude": -33.8688,
        "longitude": 151.2093,
        "timezone": "Australia/Sydney",
        "population": 5312000
    },
    {
        "name": "Mumbai",
        "country": "India",
        "latitude": 19.0760,
        "longitude": 72.8777,
        "timezone": "Asia/Kolkata",
        "population": 20411000
    }
]

@router.get("/search", response_model=ApiResponse)
async def search_locations(query: str, limit: int = 10):
    """
    Search for locations by name.
    """
    try:
        logger.info(f"Searching for locations with query: {query}")
        
        if not query:
            raise HTTPException(status_code=400, detail="Query parameter is required")
        
        # Simple search implementation
        query_lower = query.lower()
        results = []
        
        for location in LOCATION_DATA:
            if query_lower in location["name"].lower() or query_lower in location["country"].lower():
                results.append(location)
                if len(results) >= limit:
                    break
        
        return ApiResponse(
            success=True,
            data={
                "results": results
            },
            message=f"Found {len(results)} locations",
            timestamp=datetime.utcnow()
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error searching locations: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error searching locations: {str(e)}")

@router.get("/timezone", response_model=ApiResponse)
async def get_timezone(latitude: float, longitude: float):
    """
    Get timezone information for a specific latitude and longitude.
    """
    try:
        logger.info(f"Getting timezone for coordinates: {latitude}, {longitude}")
        
        # Simple implementation - in a real application, you would use a proper timezone API
        # For now, we'll determine timezone based on longitude
        
        if -150 <= longitude < -60:
            timezone = "America/New_York"
            offset = "-05:00"
            dst = True
        elif -60 <= longitude < 0:
            timezone = "America/Sao_Paulo"
            offset = "-03:00"
            dst = True
        elif 0 <= longitude < 60:
            timezone = "Europe/London"
            offset = "+00:00"
            dst = True
        elif 60 <= longitude < 120:
            timezone = "Asia/Dubai"
            offset = "+04:00"
            dst = False
        else:
            timezone = "Asia/Tokyo"
            offset = "+09:00"
            dst = False
        
        return ApiResponse(
            success=True,
            data={
                "timezone": timezone,
                "offset": offset,
                "dst": dst
            },
            message="Timezone information retrieved successfully",
            timestamp=datetime.utcnow()
        )
        
    except Exception as e:
        logger.error(f"Error getting timezone: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error getting timezone: {str(e)}")

@router.get("/popular", response_model=ApiResponse)
async def get_popular_locations():
    """
    Get a list of popular locations.
    """
    try:
        logger.info("Getting popular locations")
        
        # Return top 10 locations by population
        popular_locations = sorted(LOCATION_DATA, key=lambda x: x.get("population", 0), reverse=True)[:10]
        
        return ApiResponse(
            success=True,
            data={
                "results": popular_locations
            },
            message="Popular locations retrieved successfully",
            timestamp=datetime.utcnow()
        )
        
    except Exception as e:
        logger.error(f"Error getting popular locations: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error getting popular locations: {str(e)}")