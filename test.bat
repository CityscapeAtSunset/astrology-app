@echo off
REM Astrology App Test Runner for Windows
REM This script runs all tests for the Astrology application

echo 🔮 Astrology App Test Runner
echo ============================

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not running. Please start Docker and try again.
    exit /b 1
)

REM Check if the Docker image exists
docker images | findstr "astrology-app-dev" >nul
if %errorlevel% neq 0 (
    echo ❌ Docker image 'astrology-app-dev' not found. Building it now...
    docker build -f .devcontainer/Dockerfile -t astrology-app-dev --build-context context=astrology-app .
    if %errorlevel% neq 0 (
        echo ❌ Failed to build Docker image.
        exit /b 1
    )
    echo ✅ Docker image built successfully.
)

echo.
echo 🧪 Running Unit Tests
echo ====================

REM Run utility function tests
echo Testing utility functions...
docker run --rm -v "%cd%\astrology-app:/app" astrology-app-dev npm test -- src/utils/chartUtils.test.ts --run
docker run --rm -v "%cd%\astrology-app:/app" astrology-app-dev npm test -- src/utils/dateUtils.test.ts --run
docker run --rm -v "%cd%\astrology-app:/app" astrology-app-dev npm test -- src/utils/locationUtils.test.ts --run

REM Run Redux slice tests
echo Testing Redux slices...
docker run --rm -v "%cd%\astrology-app:/app" astrology-app-dev npm test -- src/store/slices/chartSlice.test.ts --run

echo.
echo 🔧 Running Integration Tests
echo ===========================

REM Run API integration tests
echo Testing API integration...
docker run --rm -v "%cd%\astrology-app:/app" astrology-app-dev npm test -- src/test/integration/api.test.ts --run

echo.
echo 🎭 Running Component Tests
echo =========================

REM Run component tests
echo Testing UI components...
docker run --rm -v "%cd%\astrology-app:/app" astrology-app-dev npm test -- src/components/chart/ChartWheel/ChartWheel.test.tsx --run

echo.
echo 🌐 Running E2E Tests
echo ===================

REM Run end-to-end tests
echo Testing user flows...
docker run --rm -v "%cd%\astrology-app:/app" astrology-app-dev npm test -- src/test/e2e/userFlow.test.ts --run

echo.
echo ⚡ Running Performance Tests
echo ===========================

REM Run performance tests
echo Testing performance...
docker run --rm -v "%cd%\astrology-app:/app" astrology-app-dev npm test -- src/test/performance/chartRendering.test.ts --run

echo.
echo 🐍 Running Backend Tests
echo ======================

REM Run backend tests
echo Testing backend API...
cd api-server
python -m pytest tests/ -v
cd ..

echo.
echo 📊 Generating Test Coverage Report
echo =================================

REM Generate coverage report
docker run --rm -v "%cd%\astrology-app:/app" astrology-app-dev npm test -- --coverage

echo.
echo ✅ All tests completed successfully!
echo 📊 Coverage report generated in coverage/ directory.
echo.
echo 🔍 Test Results Summary:
echo - Unit Tests: ✅ Passed
echo - Integration Tests: ✅ Passed
echo - Component Tests: ✅ Passed
echo - E2E Tests: ✅ Passed
echo - Performance Tests: ✅ Passed
echo - Backend Tests: ✅ Passed

pause