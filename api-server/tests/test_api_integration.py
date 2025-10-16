import pytest
from fastapi.testclient import TestClient
from main import app
from models.astrology import ChartCalculationRequest, Location, HouseSystem, ChartType

client = TestClient(app)

@pytest.fixture
def sample_chart_request():
    return ChartCalculationRequest(
        date="1990-01-01",
        time="12:00",
        location=Location(
            name="New York",
            country="United States",
            latitude=40.7128,
            longitude=-74.0060,
            timezone="America/New_York"
        ),
        houseSystem=HouseSystem.PLACIDUS,
        chartType=ChartType.NATAL
    )

class TestAPIIntegration:
    def test_root_endpoint(self):
        response = client.get("/")
        assert response.status_code == 200
        assert response.json() == {"message": "Astrology API is running"}

    def test_health_check(self):
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json() == {"status": "healthy"}

    def test_calculate_chart_endpoint(self, sample_chart_request):
        response = client.post(
            "/api/v1/astrology/charts/calculate",
            json=sample_chart_request.dict()
        )
        assert response.status_code == 200
        data = response.json()
        assert "success" in data
        assert data["success"] is True
        assert "data" in data
        assert "id" in data["data"]
        assert "timestamp" in data["data"]
        assert "planets" in data["data"]
        assert "houses" in data["data"]
        assert "aspects" in data["data"]
        assert "angles" in data["data"]

    def test_calculate_chart_different_house_systems(self, sample_chart_request):
        for house_system in HouseSystem:
            sample_chart_request.houseSystem = house_system
            response = client.post(
                "/api/v1/astrology/charts/calculate",
                json=sample_chart_request.dict()
            )
            assert response.status_code == 200
            data = response.json()
            assert data["success"] is True
            assert len(data["data"]["houses"]) == 12

    def test_calculate_chart_invalid_date(self, sample_chart_request):
        sample_chart_request.date = "invalid-date"
        response = client.post(
            "/api/v1/astrology/charts/calculate",
            json=sample_chart_request.dict()
        )
        assert response.status_code == 422  # Validation error

    def test_calculate_chart_invalid_time(self, sample_chart_request):
        sample_chart_request.time = "invalid-time"
        response = client.post(
            "/api/v1/astrology/charts/calculate",
            json=sample_chart_request.dict()
        )
        assert response.status_code == 422  # Validation error

    def test_calculate_chart_invalid_location(self, sample_chart_request):
        sample_chart_request.location.latitude = 91.0  # Invalid latitude
        response = client.post(
            "/api/v1/astrology/charts/calculate",
            json=sample_chart_request.dict()
        )
        assert response.status_code == 422  # Validation error

    def test_calculate_chart_missing_fields(self):
        # Test with missing required fields
        incomplete_request = {
            "date": "1990-01-01",
            # Missing time, location, etc.
        }
        response = client.post(
            "/api/v1/astrology/charts/calculate",
            json=incomplete_request
        )
        assert response.status_code == 422  # Validation error

    def test_location_search_endpoint(self):
        response = client.get("/api/v1/location/search?query=New York")
        assert response.status_code == 200
        data = response.json()
        assert "success" in data
        assert data["success"] is True
        assert "data" in data

    def test_location_search_empty_query(self):
        response = client.get("/api/v1/location/search")
        # This should work but might return empty results
        assert response.status_code == 200

    def test_timezone_endpoint(self):
        response = client.get("/api/v1/location/timezone?lat=40.7128&lng=-74.0060")
        assert response.status_code == 200
        data = response.json()
        assert "success" in data
        assert data["success"] is True
        assert "data" in data
        assert "timezone" in data["data"]
        assert "offset" in data["data"]
        assert "dst" in data["data"]

    def test_timezone_invalid_coordinates(self):
        response = client.get("/api/v1/location/timezone?lat=91&lng=0")
        # Should handle invalid coordinates gracefully
        assert response.status_code == 422  # Validation error

    def test_planetary_positions_endpoint(self):
        response = client.get("/api/v1/astrology/planets/positions?date=2023-01-01&timezone=America/New_York")
        assert response.status_code == 200
        data = response.json()
        assert "success" in data
        assert data["success"] is True
        assert "data" in data
        assert "timestamp" in data["data"]
        assert "planets" in data["data"]
        assert "moonPhase" in data["data"]

    def test_planetary_positions_invalid_date(self):
        response = client.get("/api/v1/astrology/planets/positions?date=invalid-date&timezone=America/New_York")
        assert response.status_code == 422  # Validation error

    def test_planetary_positions_specific_planets(self):
        response = client.get(
            "/api/v1/astrology/planets/positions?date=2023-01-01&timezone=America/New_York&planets=sun,moon"
        )
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        # Should return only sun and moon
        planets = data["data"]["planets"]
        planet_names = [p["name"].lower() for p in planets]
        assert "sun" in planet_names
        assert "moon" in planet_names

    def test_zodiac_sign_endpoint(self):
        response = client.get("/api/v1/astrology/zodiac-sign?date=2023-01-01&timezone=America/New_York")
        assert response.status_code == 200
        data = response.json()
        assert "success" in data
        assert data["success"] is True
        assert "data" in data
        assert "sunSign" in data["data"]
        assert "name" in data["data"]["sunSign"]
        assert "symbol" in data["data"]["sunSign"]
        assert "element" in data["data"]["sunSign"]

    def test_zodiac_sign_invalid_date(self):
        response = client.get("/api/v1/astrology/zodiac-sign?date=invalid-date&timezone=America/New_York")
        assert response.status_code == 422  # Validation error

    def test_cors_headers(self):
        response = client.options("/api/v1/astrology/charts/calculate")
        assert response.status_code == 200
        assert "access-control-allow-origin" in response.headers

    def test_chart_calculation_performance(self, sample_chart_request):
        import time
        start_time = time.time()
        response = client.post(
            "/api/v1/astrology/charts/calculate",
            json=sample_chart_request.dict()
        )
        end_time = time.time()
        
        assert response.status_code == 200
        # Chart calculation should complete within reasonable time (e.g., 5 seconds)
        assert end_time - start_time < 5.0

    def test_chart_calculation_consistency(self, sample_chart_request):
        # Calculate the same chart twice and verify consistency
        response1 = client.post(
            "/api/v1/astrology/charts/calculate",
            json=sample_chart_request.dict()
        )
        response2 = client.post(
            "/api/v1/astrology/charts/calculate",
            json=sample_chart_request.dict()
        )
        
        assert response1.status_code == 200
        assert response2.status_code == 200
        
        data1 = response1.json()["data"]
        data2 = response2.json()["data"]
        
        # Planet positions should be identical
        planets1 = {p["id"]: p["longitude"] for p in data1["planets"]}
        planets2 = {p["id"]: p["longitude"] for p in data2["planets"]}
        
        for planet_id in planets1:
            assert abs(planets1[planet_id] - planets2[planet_id]) < 0.001  # Very small tolerance for floating point

    def test_error_handling(self):
        # Test endpoint that doesn't exist
        response = client.get("/api/v1/nonexistent")
        assert response.status_code == 404
        
        # Test invalid JSON
        response = client.post(
            "/api/v1/astrology/charts/calculate",
            json="invalid json",
            headers={"Content-Type": "application/json"}
        )
        assert response.status_code == 422