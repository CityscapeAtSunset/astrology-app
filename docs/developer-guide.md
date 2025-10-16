# Astrology App Developer Guide

This comprehensive developer guide provides technical information about the Astrology application architecture, design decisions, and implementation details.

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Technology Stack](#technology-stack)
4. [Project Structure](#project-structure)
5. [Component Library](#component-library)
6. [State Management](#state-management)
7. [API Integration](#api-integration)
8. [Chart Calculation Engine](#chart-calculation-engine)
9. [Development Environment Setup](#development-environment-setup)
10. [Testing Approach](#testing-approach)
11. [Code Style and Standards](#code-style-and-standards)
12. [Contributing Guidelines](#contributing-guidelines)

## Project Overview

The Astrology App is a comprehensive mobile-first application built with React, TypeScript, and Ionic Framework. It provides accurate astrological calculations, interactive birth chart visualizations, and personalized horoscopes.

### Key Features

- **Birth Chart Generation**: Accurate calculations using Flatlib astrology library
- **Interactive Visualizations**: Touch-enabled chart wheel with zoom and rotation
- **User Profiles**: Management of multiple birth charts and profiles
- **Horoscope System**: Personalized daily, weekly, and monthly horoscopes
- **Mobile-First Design**: Optimized for mobile devices with Capacitor
- **Offline Support**: PWA capabilities for offline usage

### Design Principles

- **Performance**: Optimized for mobile devices with lazy loading and efficient rendering
- **Accessibility**: WCAG compliant with proper ARIA labels and keyboard navigation
- **Responsive Design**: Adaptive layouts for different screen sizes
- **User Experience**: Intuitive interface with smooth animations and transitions
- **Maintainability**: Clean code architecture with separation of concerns

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (React)                     │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   Pages     │  │ Components  │  │    State Management │  │
│  │             │  │             │  │                     │  │
│  │ - Home      │  │ - ChartWheel│  │ - Redux Toolkit     │  │
│  │ - Chart     │  │ - Navigation│  │ - RTK Query         │  │
│  │ - Horoscope │  │ - Modal     │  │ - Thunks            │  │
│  │ - Profile   │  │ - Card      │  │                     │  │
│  │ - Settings  │  │ - Button    │  │                     │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
├─────────────────────────────────────────────────────────────┤
│                      API Layer                              │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────┐ │
│  │              Backend (FastAPI/Python)                   │ │
│  │                                                         │ │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐  │ │
│  │  │   Routes    │  │  Services   │  │     Models      │  │ │
│  │  │             │  │             │  │                 │  │ │
│  │  │ - Astrology │  │ - Astrology │  │ - Chart         │  │ │
│  │  │ - Location  │  │   Service   │  │ - Planet        │  │ │
│  │  │ - Health    │  │ - Location  │  │ - House         │  │ │
│  │  │             │  │   Service   │  │ - Aspect        │  │ │
│  │  └─────────────┘  └─────────────┘  └─────────────────┘  │ │
│  └─────────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────┤
│                   Astrology Library                        │
│                     (Flatlib)                              │
└─────────────────────────────────────────────────────────────┘
```

### Component Architecture

The application follows a hierarchical component structure:

```
App
├── ThemeProvider
├── Router
├── Pages
│   ├── Home
│   ├── Chart
│   │   ├── ChartWheel
│   │   ├── BirthDataForm
│   │   └── ChartDisplay
│   ├── Horoscope
│   ├── Profile
│   └── Settings
├── Components
│   ├── Common
│   │   ├── Button
│   │   ├── Card
│   │   ├── Input
│   │   ├── Modal
│   │   ├── Navigation
│   │   └── Loading
│   ├── Chart
│   │   └── ChartWheel
│   ├── Layout
│   └── Profile
└── Services
    ├── API
    ├── Storage
    └── Calculations
```

## Technology Stack

### Frontend Technologies

- **React 18+**: Modern React with hooks and concurrent features
- **TypeScript**: Type-safe JavaScript development
- **Ionic Framework**: Mobile-first UI components and native capabilities
- **Capacitor**: Native app deployment for iOS and Android
- **Redux Toolkit**: State management with Redux
- **RTK Query**: Data fetching and caching
- **Framer Motion**: Animation library
- **Chart.js**: Chart rendering and visualization
- **Vite**: Fast build tool and development server

### Backend Technologies

- **FastAPI**: Modern Python web framework
- **Pydantic**: Data validation and serialization
- **Flatlib**: Astrology calculation library
- **Uvicorn**: ASGI server
- **Python 3.9+**: Programming language

### Development Tools

- **ESLint**: Code linting and formatting
- **Prettier**: Code formatting
- **Vitest**: Testing framework
- **Testing Library**: Component testing utilities
- **Docker**: Containerization for development

## Project Structure

```
astrology-app/
├── public/                     # Static assets
│   ├── icons/                 # App icons
│   ├── manifest.json          # PWA manifest
│   └── sw.js                  # Service worker
├── src/
│   ├── components/            # Reusable components
│   │   ├── common/           # Generic UI components
│   │   ├── chart/            # Chart-specific components
│   │   ├── layout/           # Layout components
│   │   └── profile/          # Profile components
│   ├── pages/                # Page components
│   │   ├── Home/             # Home page
│   │   ├── Chart/            # Chart page
│   │   ├── Horoscope/        # Horoscope page
│   │   ├── Profile/          # Profile page
│   │   └── Settings/         # Settings page
│   ├── services/             # Business logic
│   │   ├── api/              # API services
│   │   ├── storage/          # Local storage
│   │   └── calculations/     # Astrology calculations
│   ├── store/                # State management
│   │   ├── slices/           # Redux slices
│   │   ├── api/              # RTK Query APIs
│   │   └── thunks/           # Async thunks
│   ├── types/                # TypeScript type definitions
│   ├── utils/                # Utility functions
│   ├── styles/               # CSS and styling
│   ├── assets/               # Static assets
│   ├── App.tsx               # Root component
│   └── main.tsx              # Application entry point
├── api-server/               # Backend API
│   ├── models/               # Data models
│   ├── routes/               # API routes
│   ├── services/             # Business logic
│   └── tests/                # Backend tests
├── docs/                     # Documentation
├── android/                  # Android platform files
├── package.json              # Dependencies and scripts
├── vite.config.ts            # Vite configuration
├── tsconfig.json             # TypeScript configuration
├── capacitor.config.ts       # Capacitor configuration
└── docker-compose.yml        # Docker configuration
```

## Component Library

### Common Components

#### Button Component

```typescript
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'outline' | 'ghost' | 'astrology';
  size: 'sm' | 'md' | 'lg';
  onClick: () => void;
  children: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  icon?: string;
}
```

#### Card Component

```typescript
interface CardProps {
  variant: 'default' | 'astrology' | 'zodiac' | 'celestial' | 'golden';
  hoverable?: boolean;
  clickable?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
}
```

#### Modal Component

```typescript
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  size: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}
```

### Chart Components

#### ChartWheel Component

The ChartWheel is the core visualization component:

```typescript
interface ChartWheelProps {
  data: Chart;
  width: number;
  height: number;
  interactive?: boolean;
  showDetails?: boolean;
  onPlanetClick?: (planet: Planet) => void;
  onAspectClick?: (aspect: Aspect) => void;
  onHouseClick?: (house: House) => void;
}
```

Key features:
- Interactive SVG-based rendering
- Touch gestures for zoom and rotation
- Planet and aspect tooltips
- Responsive sizing
- Animation support

### Component Usage Examples

#### Basic Button

```typescript
import { Button } from '@/components/common';

<Button
  variant="astrology"
  size="lg"
  onClick={handleClick}
  loading={isLoading}
>
  Calculate Chart
</Button>
```

#### Chart with Interactions

```typescript
import { ChartWheel } from '@/components/chart';

<ChartWheel
  data={chartData}
  width={400}
  height={400}
  interactive={true}
  showDetails={true}
  onPlanetClick={handlePlanetClick}
  onAspectClick={handleAspectClick}
/>
```

## State Management

### Redux Store Structure

The application uses Redux Toolkit for state management:

```typescript
interface RootState {
  chart: ChartState;
  profile: ProfileState;
  horoscope: HoroscopeState;
  ui: UIState;
  settings: SettingsState;
}
```

### Chart Slice

```typescript
interface ChartState {
  currentChart: Chart | null;
  charts: Chart[];
  isLoading: boolean;
  error: string | null;
  selectedHouseSystem: HouseSystem;
  displaySettings: {
    showAspects: boolean;
    showHouses: boolean;
    showDegrees: boolean;
    showSymbols: boolean;
    aspectTypes: string[];
  };
}
```

### Profile Slice

```typescript
interface ProfileState {
  profiles: Profile[];
  currentProfile: Profile | null;
  isLoading: boolean;
  error: string | null;
}
```

### RTK Query APIs

#### Chart API

```typescript
export const chartApi = createApi({
  reducerPath: 'chartApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/v1/charts',
  }),
  tagTypes: ['Chart'],
  endpoints: (builder) => ({
    calculateChart: builder.mutation<ChartCalculationResponse, ChartCalculationRequest>({
      query: (request) => ({
        url: '/calculate',
        method: 'POST',
        body: request,
      }),
    }),
    getChart: builder.query<Chart, string>({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'Chart', id }],
    }),
    // ... other endpoints
  }),
});
```

### State Management Patterns

#### Async Operations

```typescript
// Using RTK Query for data fetching
const { data, error, isLoading } = useCalculateChartMutation();

// Using thunks for complex async operations
export const calculateBirthChart = createAsyncThunk(
  'chart/calculateBirthChart',
  async (birthData: BirthData) => {
    const response = await chartApi.calculateChart(birthData);
    return response.data;
  }
);
```

#### State Updates

```typescript
// Simple state updates with reducers
const chartSlice = createSlice({
  name: 'chart',
  initialState,
  reducers: {
    setCurrentChart: (state, action) => {
      state.currentChart = action.payload;
    },
    updateDisplaySettings: (state, action) => {
      state.displaySettings = { ...state.displaySettings, ...action.payload };
    },
  },
});
```

## API Integration

### API Client Configuration

```typescript
// src/services/api/client.ts
import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: import.meta.env.VITE_API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle common errors
    if (error.response?.status === 401) {
      // Handle unauthorized
    }
    return Promise.reject(error);
  }
);
```

### API Service Examples

#### Chart Service

```typescript
// src/services/api/astrology.ts
import { apiClient } from './client';
import { Chart, ChartCalculationRequest } from '@/types';

export const chartService = {
  calculateChart: async (request: ChartCalculationRequest): Promise<Chart> => {
    const response = await apiClient.post('/astrology/calculate', request);
    return response.data.data;
  },
  
  getChart: async (id: string): Promise<Chart> => {
    const response = await apiClient.get(`/charts/${id}`);
    return response.data.data;
  },
  
  saveChart: async (chart: Partial<Chart>): Promise<Chart> => {
    const response = await apiClient.put(`/charts/${chart.id}`, chart);
    return response.data.data;
  },
};
```

### Error Handling

```typescript
// src/services/api/errorHandler.ts
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const handleApiError = (error: any): ApiError => {
  if (error.response) {
    return new ApiError(
      error.response.data.message || 'API Error',
      error.response.status,
      error.response.data
    );
  } else if (error.request) {
    return new ApiError('Network Error', 0);
  } else {
    return new ApiError(error.message, 0);
  }
};
```

## Chart Calculation Engine

### Backend Astrology Service

The backend uses the Flatlib library for accurate astrological calculations:

```python
# api-server/services/astrology_service.py
from flatlib.datetime import Datetime
from flatlib.geopos import GeoPos
from flatlib.chart import Chart

class AstrologyService:
    def calculate_chart(self, date: str, time: str, location: Location, house_system: HouseSystem):
        # Parse date and time
        dt = datetime.strptime(f"{date} {time}", "%Y-%m-%d %H:%M")
        
        # Create Flatlib objects
        flatlib_dt = Datetime(dt.year, dt.month, dt.day, dt.hour, dt.minute)
        flatlib_pos = GeoPos(location.latitude, location.longitude)
        
        # Create chart
        chart = Chart(flatlib_dt, flatlib_pos, hsys=HOUSE_SYSTEM_MAP[house_system])
        
        # Calculate planets, houses, aspects, and angles
        planets = self._calculate_planets(chart)
        houses = self._calculate_houses(chart)
        aspects = self._calculate_aspects(chart, planets)
        angles = self._calculate_angles(chart)
        
        return ChartCalculationResponse(
            planets=planets,
            houses=houses,
            aspects=aspects,
            angles=angles
        )
```

### Frontend Chart Utilities

```typescript
// src/utils/chartUtils.ts
export const getZodiacSign = (longitude: number): string => {
  const normalizedLongitude = ((longitude % 360) + 360) % 360;
  const signIndex = Math.floor(normalizedLongitude / 30);
  const signs = [
    'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
    'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'
  ];
  return signs[signIndex];
};

export const calculateAspect = (planet1Longitude: number, planet2Longitude: number) => {
  const angle = Math.abs(planet1Longitude - planet2Longitude);
  const normalizedAngle = angle > 180 ? 360 - angle : angle;
  
  const aspects = [
    { type: 'conjunction', angle: 0, maxOrb: 8 },
    { type: 'opposition', angle: 180, maxOrb: 8 },
    { type: 'trine', angle: 120, maxOrb: 8 },
    { type: 'square', angle: 90, maxOrb: 8 },
    { type: 'sextile', angle: 60, maxOrb: 6 },
  ];
  
  for (const aspect of aspects) {
    const orb = Math.abs(normalizedAngle - aspect.angle);
    if (orb <= aspect.maxOrb) {
      return { type: aspect.type, angle: normalizedAngle, orb };
    }
  }
  
  return null;
};
```

## Development Environment Setup

### Prerequisites

- Node.js 18+ and npm
- Python 3.9+ and pip
- Docker and Docker Compose
- Android Studio (for mobile development)

### Installation Steps

1. **Clone the Repository**
   ```bash
   git clone <repository-url>
   cd astrology-app
   ```

2. **Install Frontend Dependencies**
   ```bash
   npm install
   ```

3. **Install Backend Dependencies**
   ```bash
   cd api-server
   pip install -r requirements.txt
   cd ..
   ```

4. **Environment Configuration**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

5. **Start Development Servers**
   ```bash
   # Using Docker Compose (recommended)
   docker-compose up -d
   
   # Or manually:
   # Start backend
   cd api-server
   python main.py
   
   # Start frontend (in another terminal)
   npm run dev
   ```

### Development Scripts

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "capacitor:sync": "cap sync",
    "capacitor:open:android": "cap open android",
    "capacitor:run:android": "cap run android"
  }
}
```

### VS Code Configuration

```json
// .vscode/settings.json
{
  "typescript.preferences.importModuleSpecifier": "relative",
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "files.associations": {
    "*.css": "tailwindcss"
  }
}
```

### Dev Container Setup

The project includes a Dev Container configuration for consistent development environments:

```json
// .devcontainer/devcontainer.json
{
  "name": "Astrology App",
  "dockerComposeFile": "../docker-compose.yml",
  "service": "app",
  "workspaceFolder": "/app",
  "extensions": [
    "esbenp.prettier-vscode",
    "dbaeumer.vscode-eslint",
    "bradlc.vscode-tailwindcss"
  ]
}
```

## Testing Approach

### Frontend Testing

#### Unit Tests

```typescript
// src/utils/chartUtils.test.ts
import { describe, it, expect } from 'vitest';
import { getZodiacSign, calculateAspect } from './chartUtils';

describe('chartUtils', () => {
  it('should return correct zodiac sign', () => {
    expect(getZodiacSign(30)).toBe('taurus');
    expect(getZodiacSign(90)).toBe('cancer');
    expect(getZodiacSign(180)).toBe('libra');
  });
  
  it('should calculate aspects correctly', () => {
    const aspect = calculateAspect(0, 90);
    expect(aspect?.type).toBe('square');
    expect(aspect?.angle).toBe(90);
  });
});
```

#### Component Tests

```typescript
// src/components/chart/ChartWheel/ChartWheel.test.tsx
import { render, screen } from '@testing-library/react';
import { ChartWheel } from './ChartWheel';
import { mockChart } from '@/test/mocks';

describe('ChartWheel', () => {
  it('should render chart wheel', () => {
    render(<ChartWheel data={mockChart} width={400} height={400} />);
    expect(screen.getByRole('img')).toBeInTheDocument();
  });
  
  it('should handle planet clicks', () => {
    const onPlanetClick = vi.fn();
    render(
      <ChartWheel 
        data={mockChart} 
        width={400} 
        height={400} 
        onPlanetClick={onPlanetClick}
      />
    );
    
    // Test planet click interaction
    // Implementation depends on your testing approach
  });
});
```

#### Integration Tests

```typescript
// src/test/e2e/userFlow.test.ts
import { test, expect } from '@playwright/test';

test('user can create and view birth chart', async ({ page }) => {
  await page.goto('/');
  
  // Navigate to chart page
  await page.click('[data-testid="chart-nav"]');
  
  // Fill birth data
  await page.fill('[data-testid="name-input"]', 'John Doe');
  await page.fill('[data-testid="date-input"]', '1990-01-01');
  await page.fill('[data-testid="time-input"]', '12:00');
  await page.fill('[data-testid="location-input"]', 'New York, USA');
  
  // Calculate chart
  await page.click('[data-testid="calculate-button"]');
  
  // Verify chart is displayed
  await expect(page.locator('[data-testid="chart-wheel"]')).toBeVisible();
});
```

### Backend Testing

#### Unit Tests

```python
# api-server/tests/test_astrology_service.py
import pytest
from services.astrology_service import AstrologyService
from models.astrology import Location, HouseSystem

class TestAstrologyService:
    def setup_method(self):
        self.service = AstrologyService()
        self.location = Location(
            name="New York",
            country="USA",
            latitude=40.7128,
            longitude=-74.0060,
            timezone="America/New_York"
        )
    
    def test_calculate_chart(self):
        chart = self.service.calculate_chart(
            date="1990-01-01",
            time="12:00",
            location=self.location,
            house_system=HouseSystem.PLACIDUS
        )
        
        assert chart.planets is not None
        assert len(chart.planets) > 0
        assert chart.houses is not None
        assert len(chart.houses) == 12
```

#### API Tests

```python
# api-server/tests/test_api_integration.py
import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_calculate_chart_endpoint():
    response = client.post("/api/v1/astrology/calculate", json={
        "date": "1990-01-01",
        "time": "12:00",
        "location": {
            "name": "New York",
            "country": "USA",
            "latitude": 40.7128,
            "longitude": -74.0060,
            "timezone": "America/New_York"
        },
        "houseSystem": "placidus"
    })
    
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert "planets" in data["data"]
    assert "houses" in data["data"]
```

### Test Configuration

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    globals: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

## Code Style and Standards

### ESLint Configuration

```json
// .eslintrc.cjs
module.exports = {
  root: true,
  env: { browser: true, es2020: true },
  extends: [
    'eslint:recommended',
    '@typescript-eslint/recommended',
    'plugin:react-hooks/recommended',
  ],
  ignorePatterns: ['dist', '.eslintrc.cjs'],
  parser: '@typescript-eslint/parser',
  plugins: ['react-refresh'],
  rules: {
    'react-refresh/only-export-components': [
      'warn',
      { allowConstantExport: true },
    ],
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    'prefer-const': 'error',
    'no-var': 'error',
  },
};
```

### Prettier Configuration

```json
// .prettierrc
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false
}
```

### TypeScript Configuration

```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### Coding Standards

#### Component Structure

```typescript
// Component file structure
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';

// Types
interface ComponentProps {
  // Props definition
}

// Component implementation
const Component: React.FC<ComponentProps> = ({ prop1, prop2 }) => {
  // Hooks
  const [state, setState] = useState();
  const dispatch = useDispatch();
  
  // Effects
  useEffect(() => {
    // Effect logic
  }, []);
  
  // Event handlers
  const handleClick = () => {
    // Handler logic
  };
  
  // Render
  return (
    <motion.div>
      {/* JSX content */}
    </motion.div>
  );
};

export default Component;
```

#### File Naming Conventions

- **Components**: PascalCase (e.g., `ChartWheel.tsx`)
- **Utilities**: camelCase (e.g., `chartUtils.ts`)
- **Types**: camelCase (e.g., `chartTypes.ts`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `API_CONSTANTS.ts`)
- **Hooks**: camelCase with `use` prefix (e.g., `useChart.ts`)

## Contributing Guidelines

### Development Workflow

1. **Create Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make Changes**
   - Follow coding standards
   - Write tests for new features
   - Update documentation

3. **Run Tests**
   ```bash
   npm run test
   npm run lint
   ```

4. **Commit Changes**
   ```bash
   git commit -m "feat: add new feature description"
   ```

5. **Push and Create Pull Request**
   ```bash
   git push origin feature/your-feature-name
   ```

### Commit Message Convention

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes
- `refactor`: Code refactoring
- `test`: Test changes
- `chore`: Build process or auxiliary tool changes

### Pull Request Template

```markdown
## Description
Brief description of the changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] Tests added/updated
```

---

This developer guide provides comprehensive information about the Astrology application's architecture, implementation, and development practices. For specific implementation details, refer to the source code and inline documentation.