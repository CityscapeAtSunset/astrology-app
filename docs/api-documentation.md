# Astrology App API Documentation

This comprehensive API documentation provides detailed information about all endpoints, request/response formats, authentication, and error handling for the Astrology application backend.

## Table of Contents

1. [API Overview](#api-overview)
2. [Base URL and Versioning](#base-url-and-versioning)
3. [Authentication](#authentication)
4. [Error Handling](#error-handling)
5. [Rate Limiting](#rate-limiting)
6. [Endpoints](#endpoints)
   - [Chart Calculation](#chart-calculation)
   - [Planetary Positions](#planetary-positions)
   - [Transits](#transits)
   - [Zodiac Signs](#zodiac-signs)
   - [Location Services](#location-services)
   - [System Information](#system-information)
7. [Data Models](#data-models)
8. [Astrology Calculation Algorithms](#astrology-calculation-algorithms)

## API Overview

The Astrology App API is a RESTful API built with FastAPI that provides accurate astrological calculations, planetary positions, and chart generation services. The API uses the Flatlib library for precise astronomical calculations.

### Key Features

- **Birth Chart Calculation**: Complete natal chart generation with planets, houses, and aspects
- **Planetary Positions**: Current and historical planetary positions
- **Transit Analysis**: Planetary transits in relation to natal charts
- **Zodiac Information**: Detailed zodiac sign data and characteristics
- **Location Services**: Geographic data and timezone information
- **House Systems**: Support for multiple house calculation systems

## Base URL and Versioning

### Base URL

```
Development: http://localhost:8000
Production: https://api.astrologyapp.com
```

### API Versioning

The API uses URL path versioning:

```
/api/v1/
```

All endpoints are prefixed with the version number to ensure backward compatibility.

## Authentication

### Current Status

Currently, the API does not require authentication for public endpoints. However, authentication is planned for future releases.

### Planned Authentication

```http
Authorization: Bearer <your-api-key>
```

### API Key Usage

```http
X-API-Key: <your-api-key>
```

## Error Handling

### Standard Error Response Format

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input provided",
    "details": {
      "field": "date",
      "issue": "Invalid date format. Expected YYYY-MM-DD"
    }
  },
  "timestamp": "2023-10-16T04:15:44.996Z"
}
```

### HTTP Status Codes

| Code | Description | Usage |
|------|-------------|-------|
| 200 | OK | Successful request |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid request parameters |
| 401 | Unauthorized | Authentication required |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 422 | Unprocessable Entity | Validation errors |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error |

### Common Error Codes

| Error Code | Description |
|------------|-------------|
| `VALIDATION_ERROR` | Invalid input parameters |
| `CALCULATION_ERROR` | Astrology calculation failed |
| `LOCATION_NOT_FOUND` | Location could not be found |
| `INVALID_DATE` | Invalid date or time format |
| `RATE_LIMIT_EXCEEDED` | Too many requests |

## Rate Limiting

### Current Limits

- **Public Endpoints**: 100 requests per hour per IP
- **Authenticated Endpoints**: 1000 requests per hour per API key

### Rate Limit Headers

```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1697438144
```

## Endpoints

### Chart Calculation

#### Calculate Birth Chart

Calculates a complete birth chart based on date, time, and location.

```http
POST /api/v1/astrology/calculate
```

**Request Body**

```json
{
  "date": "1990-01-01",
  "time": "12:00",
  "location": {
    "name": "New York",
    "country": "USA",
    "latitude": 40.7128,
    "longitude": -74.0060,
    "timezone": "America/New_York"
  },
  "houseSystem": "placidus",
  "chartType": "natal"
}
```

**Response Body**

```json
{
  "success": true,
  "data": {
    "id": "chart_20231016_041544",
    "timestamp": "2023-10-16T04:15:44.996Z",
    "planets": [
      {
        "id": "sun",
        "name": "Sun",
        "symbol": "☉",
        "longitude": 280.5,
        "latitude": 0.0,
        "sign": "capricorn",
        "house": 10,
        "speed": 0.95,
        "retrograde": false
      },
      {
        "id": "moon",
        "name": "Moon",
        "symbol": "☽",
        "longitude": 45.2,
        "latitude": 3.5,
        "sign": "taurus",
        "house": 2,
        "speed": 12.3,
        "retrograde": false
      }
    ],
    "houses": [
      {
        "id": 1,
        "cusp": 295.5,
        "sign": "capricorn",
        "size": 28.3
      },
      {
        "id": 2,
        "cusp": 323.8,
        "sign": "aquarius",
        "size": 31.7
      }
    ],
    "aspects": [
      {
        "id": "sun_moon_square",
        "planet1": "sun",
        "planet2": "moon",
        "type": "square",
        "angle": 90.0,
        "orb": 2.3,
        "applying": true
      }
    ],
    "angles": [
      {
        "id": "ascendant",
        "name": "Ascendant",
        "longitude": 295.5,
        "sign": "capricorn",
        "house": 1
      },
      {
        "id": "midheaven",
        "name": "Midheaven",
        "longitude": 240.8,
        "sign": "sagittarius",
        "house": 10
      }
    ]
  },
  "message": "Chart calculated successfully",
  "timestamp": "2023-10-16T04:15:44.996Z"
}
```

**Parameters**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| date | string | Yes | Birth date in YYYY-MM-DD format |
| time | string | Yes | Birth time in HH:MM format |
| location | Location | Yes | Birth location information |
| houseSystem | HouseSystem | No | House system (default: placidus) |
| chartType | ChartType | No | Chart type (default: natal) |

### Planetary Positions

#### Get Planetary Positions

Retrieves planetary positions for a specific date.

```http
POST /api/v1/astrology/planetary-positions
```

**Request Body**

```json
{
  "date": "2023-10-16",
  "timezone": "America/New_York",
  "planets": ["sun", "moon", "mercury", "venus", "mars"]
}
```

**Response Body**

```json
{
  "success": true,
  "data": {
    "timestamp": "2023-10-16T04:15:44.996Z",
    "planets": [
      {
        "name": "Sun",
        "longitude": 192.5,
        "latitude": 0.0,
        "sign": "libra",
        "speed": 0.95,
        "retrograde": false,
        "house": 7
      },
      {
        "name": "Moon",
        "longitude": 345.2,
        "latitude": 5.1,
        "sign": "pisces",
        "speed": 13.2,
        "retrograde": false,
        "house": 12
      }
    ],
    "moonPhase": {
      "name": "Waxing Gibbous",
      "phase": 0.78,
      "illumination": 85.6,
      "nextNewMoon": "2023-11-13T09:27:00Z",
      "nextFullMoon": "2023-10-28T20:24:00Z"
    }
  },
  "message": "Planetary positions retrieved successfully",
  "timestamp": "2023-10-16T04:15:44.996Z"
}
```

**Parameters**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| date | string | Yes | Date in YYYY-MM-DD format |
| timezone | string | Yes | Timezone identifier |
| planets | array | No | List of planets (default: all planets) |

### Transits

#### Calculate Transits

Calculates planetary transits for a specific date based on a birth chart.

```http
POST /api/v1/astrology/transits
```

**Request Body**

```json
{
  "birthDate": "1990-01-01",
  "birthTime": "12:00",
  "birthLocation": {
    "name": "New York",
    "country": "USA",
    "latitude": 40.7128,
    "longitude": -74.0060,
    "timezone": "America/New_York"
  },
  "transitDate": "2023-10-16",
  "houseSystem": "placidus"
}
```

**Response Body**

```json
{
  "success": true,
  "data": {
    "birthChart": {
      "id": "birth_chart_19900101",
      "timestamp": "1990-01-01T12:00:00Z",
      "planets": [...],
      "houses": [...],
      "aspects": [...],
      "angles": [...]
    },
    "transitChart": {
      "id": "transit_chart_20231016",
      "timestamp": "2023-10-16T04:15:44.996Z",
      "planets": [...],
      "houses": [...],
      "aspects": [...],
      "angles": [...]
    },
    "transits": [
      {
        "id": "transit_sun_square_natal_sun",
        "planet1": "sun",
        "planet2": "sun",
        "type": "square",
        "angle": 90.0,
        "orb": 1.5,
        "applying": false
      }
    ]
  },
  "message": "Transits calculated successfully",
  "timestamp": "2023-10-16T04:15:44.996Z"
}
```

**Parameters**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| birthDate | string | Yes | Birth date in YYYY-MM-DD format |
| birthTime | string | Yes | Birth time in HH:MM format |
| birthLocation | Location | Yes | Birth location information |
| transitDate | string | Yes | Transit date in YYYY-MM-DD format |
| houseSystem | HouseSystem | No | House system (default: placidus) |

### Zodiac Signs

#### Get Zodiac Sign Information

Retrieves zodiac sign information for a specific date.

```http
POST /api/v1/astrology/zodiac-sign
```

**Request Body**

```json
{
  "date": "1990-01-01",
  "timezone": "America/New_York"
}
```

**Response Body**

```json
{
  "success": true,
  "data": {
    "sunSign": {
      "name": "Capricorn",
      "symbol": "♑",
      "element": "Earth",
      "modality": "Cardinal",
      "ruler": "Saturn",
      "startDegree": 270,
      "endDegree": 300
    }
  },
  "message": "Zodiac sign retrieved successfully",
  "timestamp": "2023-10-16T04:15:44.996Z"
}
```

**Parameters**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| date | string | Yes | Date in YYYY-MM-DD format |
| timezone | string | Yes | Timezone identifier |

#### Get Aspect Information

Retrieves information about different aspect types.

```http
GET /api/v1/astrology/aspects
```

**Response Body**

```json
{
  "success": true,
  "data": {
    "aspects": [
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
  },
  "message": "Aspect information retrieved successfully",
  "timestamp": "2023-10-16T04:15:44.996Z"
}
```

#### Get House System Information

Retrieves information about different house systems.

```http
GET /api/v1/astrology/house-systems
```

**Response Body**

```json
{
  "success": true,
  "data": {
    "houseSystems": [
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
  },
  "message": "House system information retrieved successfully",
  "timestamp": "2023-10-16T04:15:44.996Z"
}
```

### Location Services

#### Search Locations

Search for locations by name.

```http
GET /api/v1/location/search?query=<search-term>
```

**Response Body**

```json
{
  "success": true,
  "data": {
    "locations": [
      {
        "name": "New York",
        "country": "USA",
        "latitude": 40.7128,
        "longitude": -74.0060,
        "timezone": "America/New_York"
      },
      {
        "name": "New York",
        "country": "Canada",
        "latitude": 44.5667,
        "longitude": -65.6067,
        "timezone": "America/Halifax"
      }
    ]
  },
  "message": "Locations retrieved successfully",
  "timestamp": "2023-10-16T04:15:44.996Z"
}
```

**Parameters**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| query | string | Yes | Search term for location |

#### Get Timezone Information

Retrieves timezone information for specific coordinates.

```http
GET /api/v1/location/timezone?lat=<latitude>&lng=<longitude>
```

**Response Body**

```json
{
  "success": true,
  "data": {
    "timezone": "America/New_York",
    "offset": "-04:00",
    "dst": true
  },
  "message": "Timezone information retrieved successfully",
  "timestamp": "2023-10-16T04:15:44.996Z"
}
```

**Parameters**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| lat | float | Yes | Latitude (-90 to 90) |
| lng | float | Yes | Longitude (-180 to 180) |

### System Information

#### Health Check

Check API health status.

```http
GET /health
```

**Response Body**

```json
{
  "status": "healthy",
  "timestamp": "2023-10-16T04:15:44.996Z",
  "version": "1.0.0"
}
```

#### API Information

Get API information and version.

```http
GET /
```

**Response Body**

```json
{
  "message": "Astrology API is running",
  "version": "1.0.0",
  "documentation": "https://docs.astrologyapp.com/api"
}
```

## Data Models

### Location

```typescript
interface Location {
  name: string;
  country: string;
  latitude: number; // -90 to 90
  longitude: number; // -180 to 180
  timezone: string;
}
```

### Planet

```typescript
interface Planet {
  id: string;
  name: string;
  symbol: string;
  longitude: number; // 0 to 359.99
  latitude: number; // -90 to 90
  sign: string;
  house: number; // 1 to 12
  speed: number;
  retrograde: boolean;
}
```

### House

```typescript
interface House {
  id: number; // 1 to 12
  cusp: number; // 0 to 359.99
  sign: string;
  size: number; // degrees
}
```

### Aspect

```typescript
interface Aspect {
  id: string;
  planet1: string;
  planet2: string;
  type: AspectType;
  angle: number; // 0 to 180
  orb: number; // degrees
  applying: boolean;
}
```

### Angle

```typescript
interface Angle {
  id: string;
  name: string;
  longitude: number; // 0 to 359.99
  sign: string;
  house: number; // 1 to 12
}
```

### Chart

```typescript
interface Chart {
  id: string;
  type: ChartType;
  date: string;
  time: string;
  location: Location;
  houseSystem: HouseSystem;
  planets: Planet[];
  houses: House[];
  aspects: Aspect[];
  angles: Angle[];
  createdAt: string;
  updatedAt: string;
}
```

### Enums

```typescript
enum ChartType {
  NATAL = "natal",
  TRANSIT = "transit",
  COMPOSITE = "composite",
  PROGRESSED = "progressed",
  SOLAR_RETURN = "solar-return",
  LUNAR_RETURN = "lunar-return"
}

enum AspectType {
  CONJUNCTION = "conjunction",
  OPPOSITION = "opposition",
  TRINE = "trine",
  SQUARE = "square",
  SEXTILE = "sextile",
  QUINCUNX = "quincunx",
  SEMI_SEXTILE = "semi-sextile"
}

enum HouseSystem {
  PLACIDUS = "placidus",
  KOCH = "koch",
  REGIOMONTANUS = "regiomontanus",
  CAMPANUS = "campanus",
  EQUAL = "equal",
  WHOLE_SIGN = "whole-sign"
}
```

## Astrology Calculation Algorithms

### Planetary Position Calculations

The API uses the Flatlib library for accurate planetary position calculations based on:

- **Swiss Ephemeris**: High-precision ephemeris data
- **Astronomical Algorithms**: Jean Meeus' algorithms for planetary positions
- **Time Corrections**: Automatic handling of timezone conversions and daylight saving time

### House System Calculations

Different house systems use various calculation methods:

#### Placidus System
- Based on time-based division of the diurnal arc
- Most commonly used in Western astrology
- Accurate for most latitudes except extreme polar regions

#### Koch System
- Time-based system using birth location
- Emphasizes psychological interpretation
- Not suitable for high latitudes

#### Equal House System
- Each house spans exactly 30 degrees
- Simple calculation method
- Houses align with zodiac signs

#### Whole Sign System
- Each house encompasses an entire zodiac sign
- Ancient system used in Hellenistic astrology
- Simplifies interpretation

### Aspect Calculations

Aspects are calculated using the following approach:

1. **Angular Distance**: Calculate the absolute angular distance between two planets
2. **Normalization**: Normalize angles to 0-180 degrees
3. **Orb Application**: Apply maximum orb values for each aspect type
4. **Applying/Separating**: Determine if aspect is applying or separating

```python
def calculate_aspect(planet1_lon, planet2_lon):
    angle = abs(planet1_lon - planet2_lon)
    normalized_angle = angle > 180 and 360 - angle or angle
    
    aspects = [
        {'type': 'conjunction', 'angle': 0, 'max_orb': 8},
        {'type': 'opposition', 'angle': 180, 'max_orb': 8},
        {'type': 'trine', 'angle': 120, 'max_orb': 8},
        {'type': 'square', 'angle': 90, 'max_orb': 8},
        {'type': 'sextile', 'angle': 60, 'max_orb': 6},
        {'type': 'quincunx', 'angle': 150, 'max_orb': 3},
        {'type': 'semi-sextile', 'angle': 30, 'max_orb': 2}
    ]
    
    for aspect in aspects:
        orb = abs(normalized_angle - aspect['angle'])
        if orb <= aspect['max_orb']:
            return {
                'type': aspect['type'],
                'angle': normalized_angle,
                'orb': orb
            }
    
    return None
```

### Moon Phase Calculations

Moon phases are calculated based on the angular relationship between the Sun and Moon:

```python
def calculate_moon_phase(sun_lon, moon_lon):
    phase = ((moon_lon - sun_lon) % 360) / 360
    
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
    
    illumination = 100 * (1 - abs(2 * phase - 1))
    
    return {
        'name': phase_name,
        'phase': phase,
        'illumination': illumination
    }
```

### Accuracy and Limitations

#### Accuracy
- **Planetary Positions**: Accurate to within 1 arc minute
- **House Calculations**: Accurate for most latitudes
- **Aspect Orbs**: Based on traditional astrological standards

#### Limitations
- **Extreme Latitudes**: House calculations may be less accurate above 66°N/S
- **Historical Dates**: Calculations for dates before 1900 may have reduced accuracy
- **Time Zones**: Historical time zone data may not be available for all regions

---

This API documentation provides comprehensive information about all endpoints and functionality of the Astrology application backend. For additional information or support, please refer to the developer documentation or contact the API team.