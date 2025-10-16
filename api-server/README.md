# Astrology API Server

This is the backend API server for the Astrology application, built with FastAPI and using the Flatlib library for astrological calculations.

## Features

- Birth chart calculations with multiple house systems
- Planetary positions for any date
- Transit calculations
- Aspect calculations
- Zodiac sign information
- Location search and timezone lookup

## Installation

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

2. Run the server:
```bash
python main.py
```

The API will be available at `http://localhost:8000`

## API Endpoints

### Astrology Endpoints

#### Calculate Chart
- **POST** `/api/v1/astrology/calculate`
- Calculate a complete birth chart
- Request body:
```json
{
  "date": "1990-01-01",
  "time": "12:00",
  "location": {
    "name": "New York",
    "country": "United States",
    "latitude": 40.7128,
    "longitude": -74.0060,
    "timezone": "America/New_York"
  },
  "houseSystem": "placidus",
  "chartType": "natal"
}
```

#### Get Planetary Positions
- **POST** `/api/v1/astrology/planetary-positions`
- Get planetary positions for a specific date
- Request body:
```json
{
  "date": "2023-01-01",
  "timezone": "America/New_York",
  "planets": ["sun", "moon", "mercury", "venus"]
}
```

#### Calculate Transits
- **POST** `/api/v1/astrology/transits`
- Calculate transits for a specific date based on a birth chart
- Request body:
```json
{
  "birthDate": "1990-01-01",
  "birthTime": "12:00",
  "birthLocation": {
    "name": "New York",
    "country": "United States",
    "latitude": 40.7128,
    "longitude": -74.0060,
    "timezone": "America/New_York"
  },
  "transitDate": "2023-01-01",
  "houseSystem": "placidus"
}
```

#### Get Zodiac Sign
- **POST** `/api/v1/astrology/zodiac-sign`
- Get zodiac sign information for a specific date
- Request body:
```json
{
  "date": "1990-01-01",
  "timezone": "America/New_York"
}
```

#### Get Aspect Information
- **GET** `/api/v1/astrology/aspects`
- Get information about different aspect types

#### Get House Systems
- **GET** `/api/v1/astrology/house-systems`
- Get information about different house systems

### Location Endpoints

#### Search Locations
- **GET** `/api/v1/location/search`
- Search for locations by name
- Query parameters:
  - `query`: Search query
  - `limit`: Maximum number of results (optional)

#### Get Timezone
- **GET** `/api/v1/location/timezone`
- Get timezone information for specific coordinates
- Query parameters:
  - `latitude`: Latitude
  - `longitude`: Longitude

#### Get Popular Locations
- **GET** `/api/v1/location/popular`
- Get a list of popular locations

## Testing

Run the test suite:
```bash
python -m pytest tests/
```

Or run a specific test file:
```bash
python -m unittest tests.test_astrology_service
```

## Architecture

The API server follows a clean architecture pattern:

- `models/`: Pydantic models for data validation
- `routes/`: API route handlers
- `services/`: Business logic and calculations
- `database/`: Database configuration (if needed)

## House Systems

The following house systems are supported:

- Placidus (default)
- Koch
- Regiomontanus
- Campanus
- Equal
- Whole Sign

## Planets

The following planets and points are calculated:

- Sun
- Moon
- Mercury
- Venus
- Mars
- Jupiter
- Saturn
- Uranus
- Neptune
- Pluto
- Chiron
- North Node
- South Node

## Aspects

The following aspect types are calculated:

- Conjunction (0°)
- Opposition (180°)
- Trine (120°)
- Square (90°)
- Sextile (60°)
- Quincunx (150°)
- Semi-sextile (30°)

## Error Handling

The API returns standard HTTP status codes and detailed error messages in the following format:

```json
{
  "success": false,
  "error": "Error message",
  "message": "Additional context",
  "timestamp": "2023-01-01T12:00:00.000Z"
}
```

## Logging

The API server uses Python's logging module with INFO level by default. Logs are printed to the console.

## Development

For development, you can use the Dev Container configuration provided with the project. This will set up a complete development environment with Python, Node.js, and all necessary dependencies.