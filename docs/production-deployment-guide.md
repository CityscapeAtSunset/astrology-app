# Production Deployment Guide

This guide provides step-by-step instructions for deploying the Astrology application to production environments.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Security Configuration](#security-configuration)
4. [Database Setup](#database-setup)
5. [Frontend Deployment](#frontend-deployment)
6. [Backend Deployment](#backend-deployment)
7. [Mobile App Deployment](#mobile-app-deployment)
8. [Monitoring and Logging](#monitoring-and-logging)
9. [Post-Deployment Checklist](#post-deployment-checklist)
10. [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Accounts and Services

1. **Domain and SSL**
   - Registered domain (e.g., astrologyapp.com)
   - SSL certificate (Let's Encrypt or commercial)

2. **Hosting Services**
   - Frontend: Netlify, Vercel, AWS S3, or similar
   - Backend: Heroku, AWS EC2, Google Cloud Run, or similar
   - Database: PostgreSQL (Heroku Postgres, AWS RDS, Google Cloud SQL)
   - Container Registry: Docker Hub, GitHub Container Registry

3. **Monitoring Services**
   - Error tracking: Sentry
   - Analytics: Google Analytics
   - Performance monitoring: Lighthouse CI

### Development Tools

- Node.js 18+ and npm
- Docker and Docker Compose
- Git
- Code editor (VS Code recommended)

## Environment Setup

### 1. Environment Variables

Create production environment variables:

```bash
# Frontend (.env.production)
VITE_API_BASE_URL=https://api.astrologyapp.com/api/v1
VITE_APP_NAME=Astrology App
VITE_APP_VERSION=1.0.0
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_CRASH_REPORTING=true
VITE_SENTRY_DSN=your_production_sentry_dsn_here

# Backend
DATABASE_URL=postgresql://username:password@hostname:5432/database_name
SECRET_KEY=your_secret_key_here
CORS_ORIGINS=["https://astrologyapp.com", "https://www.astrologyapp.com"]
SENTRY_DSN=your_production_sentry_dsn_here
LOG_LEVEL=INFO
```

### 2. Domain Configuration

Configure your domain DNS records:

```
# A Records
@                    -> Your frontend hosting IP
api                  -> Your backend hosting IP

# CNAME Records
www                  -> Your frontend hosting domain
```

## Security Configuration

### 1. SSL/TLS Setup

Ensure HTTPS is enabled for all domains:

- Frontend: Configure SSL certificate
- Backend: Configure SSL certificate
- Database: Use SSL connections

### 2. Security Headers

Configure security headers in nginx/apache:

```
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'
```

### 3. API Security

Configure API security settings:

- Rate limiting
- CORS restrictions
- Input validation
- SQL injection prevention
- XSS protection

## Database Setup

### 1. Production Database

1. Create PostgreSQL database
2. Configure connection pooling
3. Set up read replicas if needed
4. Configure automated backups

### 2. Database Migrations

Run database migrations:

```bash
# Using Alembic
cd api-server
alembic upgrade head

# Using Docker
docker-compose -f docker-compose.prod.yml exec backend alembic upgrade head
```

### 3. Database Security

1. Use strong passwords
2. Restrict access to specific IPs
3. Enable SSL connections
4. Regular security updates

## Frontend Deployment

### Option 1: Netlify Deployment

1. **Connect Repository**
   - Sign up at Netlify
   - Connect your Git repository
   - Configure build settings

2. **Build Configuration**
   ```toml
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

### Option 2: Vercel Deployment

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

### Option 3: Docker Deployment

1. **Build Docker Image**
   ```bash
   docker build -f Dockerfile.prod -t astrology-app:latest .
   ```

2. **Run Container**
   ```bash
   docker run -d -p 80:8080 --name astrology-app astrology-app:latest
   ```

## Backend Deployment

### Option 1: Heroku Deployment

1. **Install Heroku CLI**
   ```bash
   # macOS
   brew tap heroku/brew && brew install heroku
   ```

2. **Create Heroku App**
   ```bash
   heroku create astrology-api
   ```

3. **Set Environment Variables**
   ```bash
   heroku config:set DATABASE_URL=postgresql://...
   heroku config:set SECRET_KEY=your_secret_key
   ```

4. **Deploy**
   ```bash
   git subtree push --prefix api-server heroku main
   ```

### Option 2: Docker Deployment

1. **Build and Push Image**
   ```bash
   docker build -f api-server/Dockerfile.prod -t astrology-api:latest ./api-server
   docker push your-registry/astrology-api:latest
   ```

2. **Run with Docker Compose**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

### Option 3: Google Cloud Run

1. **Build and Push**
   ```bash
   gcloud builds submit --tag gcr.io/PROJECT_ID/astrology-api ./api-server
   ```

2. **Deploy**
   ```bash
   gcloud run deploy astrology-api \
     --image gcr.io/PROJECT_ID/astrology-api \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated
   ```

## Mobile App Deployment

### Android Deployment

1. **Generate Signing Key**
   ```bash
   keytool -genkey -v -keystore astrology-app-release.keystore \
     -alias astrology-app -keyalg RSA -keysize 2048 -validity 10000
   ```

2. **Configure Signing**
   ```xml
   <!-- android/app/build.gradle -->
   android {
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
               signingConfig signingConfigs.release
           }
       }
   }
   ```

3. **Build Release APK**
   ```bash
   npm run build
   npx cap sync android
   cd android
   ./gradlew assembleRelease
   ```

4. **Publish to Google Play**
   - Create Google Play Developer account
   - Upload APK or App Bundle
   - Complete store listing
   - Submit for review

## Monitoring and Logging

### 1. Error Tracking

Configure Sentry for error tracking:

```typescript
// src/monitoring/index.ts
import * as Sentry from '@sentry/react';

Sentry.init({
  dsn: 'your_sentry_dsn',
  environment: 'production',
  tracesSampleRate: 0.1,
});
```

### 2. Performance Monitoring

Set up performance monitoring:

```typescript
// Track component render times
const trackComponentRender = (componentName: string) => {
  const start = performance.now();
  return () => {
    const end = performance.now();
    const duration = end - start;
    if (duration > 100) {
      console.warn(`Slow render: ${componentName} took ${duration}ms`);
    }
  };
};
```

### 3. Analytics

Configure Google Analytics:

```typescript
// Track page views
gtag('config', 'GA_MEASUREMENT_ID', {
  page_path: window.location.pathname,
});

// Track custom events
gtag('event', 'chart_created', {
  event_category: 'engagement',
  event_label: 'birth_chart',
});
```

## Post-Deployment Checklist

### 1. Functional Testing

- [ ] All pages load correctly
- [ ] API endpoints respond correctly
- [ ] Forms submit successfully
- [ ] Authentication works
- [ ] PWA features work
- [ ] Offline functionality works

### 2. Performance Testing

- [ ] Page load times under 3 seconds
- [ ] Lighthouse score above 90
- [ ] Core Web Vitals within thresholds
- [ ] API response times under 1 second

### 3. Security Testing

- [ ] SSL certificate valid
- [ ] Security headers present
- [ ] No console errors
- [ ] No mixed content warnings
- [ ] Rate limiting working

### 4. Mobile Testing

- [ ] App installs correctly
- [ ] All features work on mobile
- [ ] Performance acceptable on mobile
- [ ] Push notifications work

### 5. Monitoring Setup

- [ ] Error tracking configured
- [ ] Analytics configured
- [ ] Performance monitoring active
- [ ] Uptime monitoring configured
- [ ] Backup systems verified

## Troubleshooting

### Common Issues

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

## Rollback Procedures

### Frontend Rollback

1. **Netlify**
   - Go to Deploys tab
   - Select previous successful deploy
   - Click "Publish deploy"

2. **Vercel**
   ```bash
   vercel --prev
   ```

3. **Docker**
   ```bash
   docker stop astrology-app
   docker run -d -p 80:8080 --name astrology-app astrology-app:previous-version
   ```

### Backend Rollback

1. **Heroku**
   ```bash
   heroku rollback
   ```

2. **Docker**
   ```bash
   docker-compose -f docker-compose.prod.yml down
   docker-compose -f docker-compose.prod.yml up -d --scale backend=1
   ```

## Maintenance

### Regular Tasks

1. **Weekly**
   - Check error logs
   - Review performance metrics
   - Update dependencies

2. **Monthly**
   - Security audit
   - Backup verification
   - Performance optimization

3. **Quarterly**
   - Major dependency updates
   - Security patches
   - Feature evaluation

### Automated Tasks

1. **Daily Backups**
   ```bash
   # Database backup
   pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql
   ```

2. **Log Rotation**
   ```bash
   # Rotate nginx logs
   logrotate /etc/logrotate.d/nginx
   ```

3. **Health Checks**
   ```bash
   # API health check
   curl -f https://api.astrologyapp.com/health || alert
   ```

---

For additional support or questions, please refer to the main documentation or contact the development team.