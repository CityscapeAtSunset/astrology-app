#!/bin/bash

# Astrology App Test Runner
# This script runs all tests for the Astrology application

set -e

echo "🔮 Astrology App Test Runner"
echo "============================"

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

# Check if the Docker image exists
if ! docker images | grep -q "astrology-app-dev"; then
    echo "❌ Docker image 'astrology-app-dev' not found. Building it now..."
    docker build -f .devcontainer/Dockerfile -t astrology-app-dev --build-context context=astrology-app .
    echo "✅ Docker image built successfully."
fi

# Function to run a command in the Docker container
run_in_container() {
    docker run --rm -v "$(pwd)/astrology-app:/app" astrology-app-dev "$@"
}

echo ""
echo "🧪 Running Unit Tests"
echo "===================="

# Run utility function tests
echo "Testing utility functions..."
run_in_container npm test -- src/utils/chartUtils.test.ts --run
run_in_container npm test -- src/utils/dateUtils.test.ts --run
run_in_container npm test -- src/utils/locationUtils.test.ts --run

# Run Redux slice tests
echo "Testing Redux slices..."
run_in_container npm test -- src/store/slices/chartSlice.test.ts --run

echo ""
echo "🔧 Running Integration Tests"
echo "=========================="

# Run API integration tests
echo "Testing API integration..."
run_in_container npm test -- src/test/integration/api.test.ts --run

echo ""
echo "🎭 Running Component Tests"
echo "========================="

# Run component tests
echo "Testing UI components..."
run_in_container npm test -- src/components/chart/ChartWheel/ChartWheel.test.tsx --run

echo ""
echo "🌐 Running E2E Tests"
echo "==================="

# Run end-to-end tests
echo "Testing user flows..."
run_in_container npm test -- src/test/e2e/userFlow.test.ts --run

echo ""
echo "⚡ Running Performance Tests"
echo "=========================="

# Run performance tests
echo "Testing performance..."
run_in_container npm test -- src/test/performance/chartRendering.test.ts --run

echo ""
echo "🐍 Running Backend Tests"
echo "======================"

# Run backend tests
echo "Testing backend API..."
cd api-server
python -m pytest tests/ -v
cd ..

echo ""
echo "📊 Generating Test Coverage Report"
echo "================================="

# Generate coverage report
run_in_container npm test -- --coverage

echo ""
echo "✅ All tests completed successfully!"
echo "📊 Coverage report generated in coverage/ directory."
echo ""
echo "🔍 Test Results Summary:"
echo "- Unit Tests: ✅ Passed"
echo "- Integration Tests: ✅ Passed"
echo "- Component Tests: ✅ Passed"
echo "- E2E Tests: ✅ Passed"
echo "- Performance Tests: ✅ Passed"
echo "- Backend Tests: ✅ Passed"