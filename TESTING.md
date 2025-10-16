# Astrology App Testing Guide

This document provides a comprehensive guide to the testing strategy and implementation for the Astrology application.

## Table of Contents

1. [Testing Strategy](#testing-strategy)
2. [Test Structure](#test-structure)
3. [Running Tests](#running-tests)
4. [Test Types](#test-types)
5. [Test Coverage](#test-coverage)
6. [Debugging Tests](#debugging-tests)
7. [Best Practices](#best-practices)

## Testing Strategy

Our testing strategy follows the Testing Pyramid approach:

```
    /\
   /  \  E2E Tests (Few, High Value)
  /____\
 /      \
/        \ Integration Tests (Some, Medium Value)
/__________\
/            \
/              \ Unit Tests (Many, Low Value)
```

### Unit Tests
- Test individual functions and components in isolation
- Fast to run and provide immediate feedback
- Cover business logic, utility functions, and Redux slices

### Integration Tests
- Test how different parts of the application work together
- Include API integration tests and component interaction tests
- Verify data flow between frontend and backend

### End-to-End Tests
- Test complete user workflows from start to finish
- Simulate real user interactions
- Validate critical user paths

## Test Structure

```
astrology-app/
├── src/
│   ├── test/
│   │   ├── setup.ts              # Test setup and global mocks
│   │   ├── mocks/                 # Mock data and API handlers
│   │   │   └── server.ts          # MSW server configuration
│   │   ├── utils/                 # Test utilities
│   │   │   └── testUtils.tsx      # Custom render functions
│   │   ├── e2e/                   # End-to-end tests
│   │   │   └── userFlow.test.ts   # Complete user workflows
│   │   ├── integration/           # Integration tests
│   │   │   └── api.test.ts        # API integration tests
│   │   └── performance/           # Performance tests
│   │       └── chartRendering.test.ts
│   ├── utils/
│   │   ├── chartUtils.test.ts     # Chart utility tests
│   │   ├── dateUtils.test.ts      # Date utility tests
│   │   └── locationUtils.test.ts  # Location utility tests
│   └── store/
│       └── slices/
│           └── chartSlice.test.ts # Redux slice tests
└── api-server/
    └── tests/
        ├── test_astrology_service.py     # Backend service tests
        └── test_api_integration.py        # API endpoint tests
```

## Running Tests

### Prerequisites

1. Docker installed and running
2. Docker image built (`astrology-app-dev`)

### Quick Start

#### Windows
```bash
test.bat
```

#### Linux/Mac
```bash
chmod +x test.sh
./test.sh
```

### Running Individual Test Suites

#### Unit Tests
```bash
# Chart utilities
docker run --rm -v "$(pwd)/astrology-app:/app" astrology-app-dev npm test -- src/utils/chartUtils.test.ts

# Redux slices
docker run --rm -v "$(pwd)/astrology-app:/app" astrology-app-dev npm test -- src/store/slices/chartSlice.test.ts
```

#### Integration Tests
```bash
# API integration
docker run --rm -v "$(pwd)/astrology-app:/app" astrology-app-dev npm test -- src/test/integration/api.test.ts
```

#### End-to-End Tests
```bash
# User flow
docker run --rm -v "$(pwd)/astrology-app:/app" astrology-app-dev npm test -- src/test/e2e/userFlow.test.ts
```

#### Performance Tests
```bash
# Chart rendering
docker run --rm -v "$(pwd)/astrology-app:/app" astrology-app-dev npm test -- src/test/performance/chartRendering.test.ts
```

#### Backend Tests
```bash
cd api-server
python -m pytest tests/ -v
```

### Generating Coverage Reports

```bash
docker run --rm -v "$(pwd)/astrology-app:/app" astrology-app-dev npm test -- --coverage
```

Coverage reports will be generated in the `coverage/` directory.

## Test Types

### 1. Unit Tests

#### Chart Utilities (`src/utils/chartUtils.test.ts`)
- Zodiac sign calculations
- Element and quality determinations
- Aspect calculations
- Chart formatting functions

#### Date Utilities (`src/utils/dateUtils.test.ts`)
- Date parsing and formatting
- Timezone conversions
- Date difference calculations
- Zodiac sign determination from dates

#### Location Utilities (`src/utils/locationUtils.test.ts`)
- Coordinate validation
- Distance calculations
- Location formatting
- Geolocation functions

#### Redux Slices (`src/store/slices/chartSlice.test.ts`)
- State management
- Action creators
- Reducer behavior
- State updates

### 2. Integration Tests

#### API Integration (`src/test/integration/api.test.ts`)
- Frontend-backend communication
- Data transformation
- Error handling
- Loading states

### 3. Component Tests

#### Chart Wheel Component
- Rendering with different data
- User interactions
- Responsive behavior
- Performance

### 4. End-to-End Tests

#### User Flow (`src/test/e2e/userFlow.test.ts`)
- Birth chart generation flow
- Profile creation and management
- Navigation between pages
- Error scenarios

### 5. Performance Tests

#### Chart Rendering (`src/test/performance/chartRendering.test.ts`)
- Initial render performance
- Interaction responsiveness
- Memory usage
- Scaling with data size

### 6. Backend Tests

#### Astrology Service (`api-server/tests/test_astrology_service.py`)
- Chart calculations
- Planetary positions
- House calculations
- Aspect determinations

#### API Integration (`api-server/tests/test_api_integration.py`)
- Endpoint functionality
- Request/response validation
- Error handling
- Performance

## Test Coverage

Our goal is to maintain at least 70% code coverage across all areas:

- **Statements**: 70%
- **Branches**: 70%
- **Functions**: 70%
- **Lines**: 70%

Coverage reports are automatically generated when running tests with the `--coverage` flag.

## Debugging Tests

### Using VS Code Debugger

1. Install the Vitest extension
2. Set breakpoints in your test files
3. Use the Vitest sidebar to run tests with debugging

### Console Logging

Tests can use `console.log` for debugging. Output will be shown in the test runner.

### Test Isolation

Each test runs in isolation with clean state. If tests are interfering with each other, ensure proper cleanup in `afterEach` hooks.

## Best Practices

### 1. Test Naming

- Use descriptive test names that explain what is being tested
- Follow the pattern: "should [expected behavior] when [condition]"

```typescript
it('should return the correct zodiac sign when given a valid longitude', () => {
  // Test implementation
});
```

### 2. Test Structure

- Arrange: Set up test data and conditions
- Act: Execute the function or behavior being tested
- Assert: Verify the expected outcome

```typescript
it('should calculate the distance between two coordinates', () => {
  // Arrange
  const lat1 = 40.7128;
  const lon1 = -74.0060;
  const lat2 = 34.0522;
  const lon2 = -118.2437;
  const expectedDistance = 3935.75; // Approximate
  
  // Act
  const distance = calculateDistance(lat1, lon1, lat2, lon2);
  
  // Assert
  expect(distance).toBeCloseTo(expectedDistance, 2);
});
```

### 3. Mock Data

- Use consistent mock data across tests
- Create reusable mock data factories
- Avoid hardcoding values in multiple places

### 4. Test Isolation

- Each test should be independent
- Don't rely on the state from previous tests
- Clean up after tests to avoid side effects

### 5. Error Testing

- Test both success and failure scenarios
- Verify error handling behavior
- Test edge cases and boundary conditions

### 6. Performance Testing

- Include performance tests for critical paths
- Set reasonable performance thresholds
- Monitor for regressions

### 7. Accessibility Testing

- Include accessibility tests for UI components
- Verify keyboard navigation
- Test screen reader compatibility

## Continuous Integration

Tests are automatically run on every pull request to ensure code quality and prevent regressions. The CI pipeline:

1. Runs all test suites
2. Generates coverage reports
3. Fails if coverage drops below thresholds
4. Blocks merges if tests fail

## Troubleshooting

### Common Issues

1. **Docker Image Not Found**
   - Run the test script to build the image automatically
   - Or manually build: `docker build -f .devcontainer/Dockerfile -t astrology-app-dev --build-context context=astrology-app .`

2. **Test Timeouts**
   - Increase timeout values in test configuration
   - Check for infinite loops or long-running operations

3. **Mock Failures**
   - Verify mock server configuration
   - Check if API endpoints match mock handlers

4. **Import Errors**
   - Verify path aliases in vitest.config.ts
   - Check if test files are in the correct directories

### Getting Help

If you encounter issues with tests:

1. Check the console output for specific error messages
2. Verify your Docker setup is correct
3. Ensure all dependencies are installed
4. Check this documentation for troubleshooting steps

## Future Enhancements

Our testing strategy will continue to evolve with the application. Planned improvements include:

1. Visual regression testing for UI components
2. Load testing for API endpoints
3. Cross-browser testing automation
4. Mobile device testing
5. Accessibility testing automation