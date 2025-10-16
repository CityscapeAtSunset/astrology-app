# Astrology App Deployment Guide

This comprehensive deployment guide provides instructions for deploying the Astrology application in various environments, including development, staging, and production.

## Table of Contents

1. [Deployment Overview](#deployment-overview)
2. [Prerequisites](#prerequisites)
3. [Environment Configuration](#environment-configuration)
4. [Development Deployment](#development-deployment)
5. [Production Deployment](#production-deployment)
6. [Backend Deployment](#backend-deployment)
7. [Frontend Deployment](#frontend-deployment)
8. [Mobile App Deployment](#mobile-app-deployment)
9. [Monitoring and Maintenance](#monitoring-and-maintenance)
10. [Troubleshooting](#troubleshooting)

## Deployment Overview

The Astrology application consists of three main components:

1. **Frontend (React/Ionic)**: Progressive Web Application with mobile capabilities
2. **Backend (FastAPI/Python)**: RESTful API for astrology calculations
3. **Database**: PostgreSQL for persistent data storage

### Deployment Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Load Balancer                        │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────┴───────────────────────────────────────┐
│                    Frontend (Static)                        │
│                 (Netlify/Vercel/S3)                         │
└─────────────────────┬───────────────────────────────────────┘
                      │ API Calls
┌─────────────────────┴───────────────────────────────────────┐
│                    Backend (API)                            │
│           (Docker Container/Heroku/AWS)                     │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────┴───────────────────────────────────────┐
│                    Database                                 │
│              (PostgreSQL/Cloud SQL)                         │
└─────────────────────────────────────────────────────────────┘
```

## Prerequisites

### Development Environment

- Node.js 18+ and npm
- Python 3.9+ and pip
- Docker and Docker Compose
- Git
- VS Code (recommended)

### Production Environment

- Cloud hosting account (AWS, Google Cloud, Azure, etc.)
- Domain name
- SSL certificate
- Database hosting
- CI/CD pipeline (GitHub Actions, GitLab CI, etc.)

### Accounts and Services

- **Version Control**: GitHub, GitLab, or Bitbucket
- **Container Registry**: Docker Hub, GitHub Container Registry
- **Frontend Hosting**: Netlify, Vercel, AWS S3, or Firebase Hosting
- **Backend Hosting**: Heroku, AWS EC2, Google Cloud Run, or Azure App Service
- **Database**: PostgreSQL (Heroku Postgres, AWS RDS, Google Cloud SQL)
- **Monitoring**: Sentry, LogRocket, or similar services
- **Analytics**: Google Analytics or similar

## Environment Configuration

### Environment Variables

#### Frontend Environment Variables

```bash
# API Configuration
VITE_API_BASE_URL=https://api.astrologyapp.com/api/v1
VITE_API_TIMEOUT=10000

# App Configuration
VITE_APP_NAME=Astrology App
VITE_APP_VERSION=1.0.0
VITE_APP_DESCRIPTION=Personal astrology application with birth charts and horoscopes

# PWA Configuration
VITE_PWA_NAME=Astrology App
VITE_PWA_SHORT_NAME=Astrology
VITE_PWA_THEME_COLOR=#1a1a2e
VITE_PWA_BACKGROUND_COLOR=#0f0f1e

# Feature Flags
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_CRASH_REPORTING=true
VITE_ENABLE_OFFLINE_MODE=true

# Third-party Services
VITE_GOOGLE_API_KEY=your_google_api_key_here
VITE_SENTRY_DSN=your_sentry_dsn_here

# Capacitor Configuration
VITE_CAPACITOR_ANDROID_SCHEME=https
```

#### Backend Environment Variables

```bash
# Database Configuration
DATABASE_URL=postgresql://username:password@hostname:5432/database_name
DATABASE_POOL_SIZE=20
DATABASE_MAX_OVERFLOW=30

# API Configuration
API_HOST=0.0.0.0
API_PORT=8000
API_WORKERS=4
API_RELOAD=false

# Security
SECRET_KEY=your_secret_key_here
CORS_ORIGINS=["https://astrologyapp.com", "https://www.astrologyapp.com"]
ALLOWED_HOSTS=["api.astrologyapp.com"]

# Logging
LOG_LEVEL=INFO
LOG_FORMAT=json

# External Services
GOOGLE_API_KEY=your_google_api_key_here
SENTRY_DSN=your_sentry_dsn_here

# Cache Configuration
REDIS_URL=redis://username:password@hostname:6379/0
CACHE_TTL=3600
```

### Configuration Files

#### Production Dockerfile

```dockerfile
# Frontend Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

```dockerfile
# Backend Dockerfile
FROM python:3.9-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Create non-root user
RUN useradd --create-home --shell /bin/bash app \
    && chown -R app:app /app
USER app

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

#### Nginx Configuration

```nginx
# nginx.conf
events {
    worker_connections 1024;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    server {
        listen 80;
        server_name astrologyapp.com www.astrologyapp.com;
        root /usr/share/nginx/html;
        index index.html;

        # Gzip compression
        gzip on;
        gzip_vary on;
        gzip_min_length 1024;
        gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;

        # Security headers
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-XSS-Protection "1; mode=block" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header Referrer-Policy "no-referrer-when-downgrade" always;
        add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;

        # Handle PWA routes
        location / {
            try_files $uri $uri/ /index.html;
        }

        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }

        # Service worker
        location /sw.js {
            expires 0;
            add_header Cache-Control "no-cache, no-store, must-revalidate";
        }
    }
}
```

## Development Deployment

### Local Development Setup

1. **Clone the Repository**
   ```bash
   git clone <repository-url>
   cd astrology-app
   ```

2. **Set Up Environment**
   ```bash
   cp .env.example .env
   # Edit .env with your local configuration
   ```

3. **Start with Docker Compose**
   ```bash
   docker-compose up -d
   ```

4. **Manual Setup (Alternative)**
   ```bash
   # Start backend
   cd api-server
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   uvicorn main:app --reload --host 0.0.0.0 --port 8000

   # Start frontend (in another terminal)
   npm install
   npm run dev
   ```

### Development Workflow

1. **Create Feature Branch**
   ```bash
   git checkout -b feature/new-feature
   ```

2. **Make Changes and Test**
   ```bash
   npm run test
   npm run lint
   ```

3. **Commit and Push**
   ```bash
   git add .
   git commit -m "feat: add new feature"
   git push origin feature/new-feature
   ```

4. **Create Pull Request**
   - Create PR in GitHub/GitLab
   - Wait for code review
   - Merge to main branch

## Production Deployment

### CI/CD Pipeline

#### GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run tests
        run: npm run test
      
      - name: Run linting
        run: npm run lint
      
      - name: Test backend
        run: |
          cd api-server
          python -m pip install -r requirements.txt
          python -m pytest

  build-and-deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v2
      
      - name: Login to Docker Hub
        uses: docker/login-action@v2
        with:
          username: ${{ secrets.DOCKER_USERNAME }}
          password: ${{ secrets.DOCKER_PASSWORD }}
      
      - name: Build and push backend
        uses: docker/build-push-action@v4
        with:
          context: ./api-server
          push: true
          tags: ${{ secrets.DOCKER_USERNAME }}/astrology-api:latest
      
      - name: Build and push frontend
        uses: docker/build-push-action@v4
        with:
          context: .
          push: true
          tags: ${{ secrets.DOCKER_USERNAME }}/astrology-app:latest
      
      - name: Deploy to production
        run: |
          # Add deployment commands here
          echo "Deploying to production..."
```

### Production Deployment Options

#### Option 1: Docker Compose (Single Server)

```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  frontend:
    image: username/astrology-app:latest
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./ssl:/etc/nginx/ssl:ro
    depends_on:
      - backend
    restart: unless-stopped

  backend:
    image: username/astrology-api:latest
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - SECRET_KEY=${SECRET_KEY}
      - REDIS_URL=${REDIS_URL}
    depends_on:
      - db
      - redis
    restart: unless-stopped

  db:
    image: postgres:14
    environment:
      - POSTGRES_DB=${POSTGRES_DB}
      - POSTGRES_USER=${POSTGRES_USER}
      - POSTGRES_PASSWORD=${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    restart: unless-stopped

volumes:
  postgres_data:
```

#### Option 2: Kubernetes (Cloud Native)

```yaml
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: astrology-frontend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: astrology-frontend
  template:
    metadata:
      labels:
        app: astrology-frontend
    spec:
      containers:
      - name: frontend
        image: username/astrology-app:latest
        ports:
        - containerPort: 80
        resources:
          requests:
            memory: "64Mi"
            cpu: "50m"
          limits:
            memory: "128Mi"
            cpu: "100m"

---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: astrology-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: astrology-backend
  template:
    metadata:
      labels:
        app: astrology-backend
    spec:
      containers:
      - name: backend
        image: username/astrology-api:latest
        ports:
        - containerPort: 8000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: astrology-secrets
              key: database-url
        resources:
          requests:
            memory: "256Mi"
            cpu: "100m"
          limits:
            memory: "512Mi"
            cpu: "200m"
```

## Backend Deployment

### Heroku Deployment

1. **Install Heroku CLI**
   ```bash
   # macOS
   brew tap heroku/brew && brew install heroku
   
   # Windows
   # Download from https://devcenter.heroku.com/articles/heroku-cli
   ```

2. **Create Heroku App**
   ```bash
   heroku create astrology-api
   ```

3. **Set Environment Variables**
   ```bash
   heroku config:set DATABASE_URL=postgresql://...
   heroku config:set SECRET_KEY=your_secret_key
   heroku config:set CORS_ORIGINS=["https://astrologyapp.com"]
   ```

4. **Deploy**
   ```bash
   # Subfolder deployment (api-server)
   heroku build:binary -a astrology-api
   git subtree push --prefix api-server heroku main
   ```

5. **Scale Dynos**
   ```bash
   heroku ps:scale web=1
   ```

### AWS Elastic Beanstalk

1. **Install EB CLI**
   ```bash
   pip install awsebcli --upgrade --user
   ```

2. **Initialize Application**
   ```bash
   cd api-server
   eb init astrology-api
   ```

3. **Create Environment**
   ```bash
   eb create production
   ```

4. **Deploy**
   ```bash
   eb deploy
   ```

### Google Cloud Run

1. **Install gcloud CLI**
   ```bash
   # Follow instructions at https://cloud.google.com/sdk/docs/install
   ```

2. **Build and Push Image**
   ```bash
   cd api-server
   gcloud builds submit --tag gcr.io/PROJECT_ID/astrology-api
   ```

3. **Deploy to Cloud Run**
   ```bash
   gcloud run deploy astrology-api \
     --image gcr.io/PROJECT_ID/astrology-api \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated
   ```

## Frontend Deployment

### Netlify Deployment

1. **Connect Repository**
   - Sign up at Netlify
   - Connect your Git repository
   - Configure build settings

2. **Build Settings**
   ```yaml
   # netlify.toml
   [build]
     publish = "dist"
     command = "npm run build"
   
   [build.environment]
     NODE_VERSION = "18"
   
   [[redirects]]
     from = "/*"
     to = "/index.html"
     status = 200
   ```

3. **Environment Variables**
   - Set in Netlify dashboard
   - Include API URL and other configuration

### Vercel Deployment

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Deploy**
   ```bash
   vercel --prod
   ```

3. **Configuration**
   ```json
   // vercel.json
   {
     "buildCommand": "npm run build",
     "outputDirectory": "dist",
     "installCommand": "npm ci",
     "framework": null,
     "rewrites": [
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```

### AWS S3 + CloudFront

1. **Create S3 Bucket**
   ```bash
   aws s3 mb s3://astrology-app-frontend
   ```

2. **Configure for Static Hosting**
   ```bash
   aws s3 website s3://astrology-app-frontend \
     --index-document index.html \
     --error-document index.html
   ```

3. **Deploy Files**
   ```bash
   npm run build
   aws s3 sync dist/ s3://astrology-app-frontend --delete
   ```

4. **Set Up CloudFront**
   - Create CloudFront distribution
   - Point to S3 bucket
   - Configure caching and SSL

## Mobile App Deployment

### Android Deployment

1. **Install Android Studio**
   - Download from https://developer.android.com/studio
   - Install Android SDK and build tools

2. **Generate Signing Key**
   ```bash
   keytool -genkey -v -keystore astrology-app-release.keystore \
     -alias astrology-app -keyalg RSA -keysize 2048 -validity 10000
   ```

3. **Configure Signing**
   ```xml
   <!-- android/app/build.gradle -->
   android {
       ...
       signingConfigs {
           release {
               storeFile file('astrology-app-release.keystore')
               storePassword 'your-store-password'
               keyAlias 'astrology-app'
               keyPassword 'your-key-password'
           }
       }
       buildTypes {
           release {
               ...
               signingConfig signingConfigs.release
           }
       }
   }
   ```

4. **Build Release APK**
   ```bash
   npm run build
   npx cap sync android
   cd android
   ./gradlew assembleRelease
   ```

5. **Publish to Google Play**
   - Create Google Play Developer account
   - Upload APK or App Bundle
   - Complete store listing
   - Submit for review

### iOS Deployment

1. **Install Xcode**
   - Download from Mac App Store
   - Install iOS Simulator

2. **Configure Apple Developer Account**
   - Enroll in Apple Developer Program
   - Create App ID and provisioning profiles

3. **Build iOS App**
   ```bash
   npm run build
   npx cap sync ios
   npx cap open ios
   ```

4. **Build in Xcode**
   - Open project in Xcode
   - Configure signing and capabilities
   - Build and archive
   - Upload to App Store Connect

## Monitoring and Maintenance

### Application Monitoring

#### Frontend Monitoring

```typescript
// src/monitoring/sentry.ts
import * as Sentry from '@sentry/react';

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.MODE,
  tracesSampleRate: 1.0,
});

// Error boundary component
export class ErrorBoundary extends React.Component {
  componentDidCatch(error, errorInfo) {
    Sentry.captureException(error, { contexts: { react: { componentStack: errorInfo.componentStack } } });
  }
}
```

#### Backend Monitoring

```python
# api-server/monitoring.py
import sentry_sdk
from sentry_sdk.integrations.fastapi import FastApiIntegration
from sentry_sdk.integrations.sqlalchemy import SqlalchemyIntegration

sentry_sdk.init(
    dsn=os.getenv("SENTRY_DSN"),
    integrations=[
        FastApiIntegration(auto_enabling_integrations=False),
        SqlalchemyIntegration(),
    ],
    traces_sample_rate=1.0,
    environment=os.getenv("ENVIRONMENT", "development")
)
```

### Logging

#### Frontend Logging

```typescript
// src/utils/logger.ts
export const logger = {
  info: (message: string, data?: any) => {
    console.log(`[INFO] ${message}`, data);
    // Send to logging service
  },
  error: (message: string, error?: Error) => {
    console.error(`[ERROR] ${message}`, error);
    // Send to logging service
  },
  warn: (message: string, data?: any) => {
    console.warn(`[WARN] ${message}`, data);
    // Send to logging service
  }
};
```

#### Backend Logging

```python
# api-server/logging_config.py
import logging
import sys
from pythonjsonlogger import jsonlogger

def setup_logging():
    logHandler = logging.StreamHandler(sys.stdout)
    formatter = jsonlogger.JsonFormatter()
    logHandler.setFormatter(formatter)
    
    logger = logging.getLogger()
    logger.setLevel(logging.INFO)
    logger.addHandler(logHandler)
    
    return logger
```

### Performance Monitoring

#### Frontend Performance

```typescript
// src/utils/performance.ts
export const measurePerformance = (name: string, fn: () => void) => {
  const start = performance.now();
  fn();
  const end = performance.now();
  console.log(`${name} took ${end - start} milliseconds`);
  
  // Send to analytics
  if (window.gtag) {
    window.gtag('event', 'performance_metric', {
      metric_name: name,
      metric_value: end - start
    });
  }
};
```

#### Backend Performance

```python
# api-server/middleware/performance.py
import time
from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware

class PerformanceMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        response = await call_next(request)
        process_time = time.time() - start_time
        
        response.headers["X-Process-Time"] = str(process_time)
        
        # Log slow requests
        if process_time > 1.0:
            logger.warning(f"Slow request: {request.url.path} took {process_time}s")
        
        return response
```

### Health Checks

#### Frontend Health Check

```typescript
// src/utils/healthCheck.ts
export const checkHealth = async () => {
  try {
    const response = await fetch('/api/health');
    const data = await response.json();
    return data.status === 'healthy';
  } catch (error) {
    return false;
  }
};
```

#### Backend Health Check

```python
# api-server/routes/health.py
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from redis import Redis

router = APIRouter()

@router.get("/health")
async def health_check(db: Session = Depends(get_db), redis: Redis = Depends(get_redis)):
    health_status = {
        "status": "healthy",
        "timestamp": datetime.utcnow(),
        "version": "1.0.0",
        "checks": {}
    }
    
    # Check database
    try:
        db.execute("SELECT 1")
        health_status["checks"]["database"] = "healthy"
    except Exception as e:
        health_status["checks"]["database"] = f"unhealthy: {str(e)}"
        health_status["status"] = "unhealthy"
    
    # Check Redis
    try:
        redis.ping()
        health_status["checks"]["redis"] = "healthy"
    except Exception as e:
        health_status["checks"]["redis"] = f"unhealthy: {str(e)}"
        health_status["status"] = "unhealthy"
    
    return health_status
```

## Troubleshooting

### Common Deployment Issues

#### Frontend Issues

**Problem**: Build fails with TypeScript errors
```bash
# Solution
npm run build --verbose
# Check for specific error messages
# Update types if needed
npm install --save-dev @types/node
```

**Problem**: API calls failing in production
```bash
# Check CORS configuration
# Verify API URL in environment variables
# Check network requests in browser dev tools
```

**Problem**: PWA not working
```bash
# Check service worker registration
# Verify manifest.json configuration
# Test with HTTPS (required for PWA)
```

#### Backend Issues

**Problem**: Database connection failed
```bash
# Check DATABASE_URL format
# Verify database credentials
# Test connection manually
psql $DATABASE_URL -c "SELECT 1"
```

**Problem**: High memory usage
```bash
# Check for memory leaks
# Monitor with tools like htop or cloud monitoring
# Optimize database queries
# Adjust worker count
```

**Problem**: Slow API responses
```bash
# Add performance monitoring
# Profile slow endpoints
# Add database indexes
# Implement caching
```

### Debugging Tools

#### Frontend Debugging

```typescript
// Enable debug mode
if (import.meta.env.DEV) {
  window.DEBUG = true;
}

// Debug component
const DebugComponent = () => {
  if (window.DEBUG) {
    console.log('Debug info:', { /* debug data */ });
  }
  return <Component />;
};
```

#### Backend Debugging

```python
# Enable debug logging
import logging
logging.basicConfig(level=logging.DEBUG)

# Debug endpoint
@app.get("/debug")
async def debug_info():
    return {
        "environment": os.getenv("ENVIRONMENT"),
        "database_url": os.getenv("DATABASE_URL")[:20] + "...",
        "version": "1.0.0"
    }
```

### Performance Optimization

#### Frontend Optimization

```typescript
// Lazy loading components
const LazyChart = lazy(() => import('./Chart'));

// Code splitting
const LazyComponent = lazy(() => 
  import('./Component').then(module => ({
    default: module.Component
  }))
);

// Image optimization
const OptimizedImage = ({ src, alt }) => (
  <img 
    src={src} 
    alt={alt}
    loading="lazy"
    decoding="async"
  />
);
```

#### Backend Optimization

```python
# Database connection pooling
from sqlalchemy import create_engine
engine = create_engine(
    DATABASE_URL,
    pool_size=20,
    max_overflow=30,
    pool_pre_ping=True
)

# Response caching
from fastapi_cache import FastAPICache
from fastapi_cache.backends.redis import RedisBackend

@app.get("/cached-endpoint")
@cache(expire=60)
async def cached_endpoint():
    return expensive_operation()
```

---

This deployment guide provides comprehensive instructions for deploying the Astrology application in various environments. For specific deployment scenarios or additional assistance, please refer to the troubleshooting section or contact the development team.