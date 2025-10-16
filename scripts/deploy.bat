@echo off
REM Astrology App Deployment Script for Windows
REM Usage: scripts\deploy.bat [environment] [options]

setlocal enabledelayedexpansion

REM Default values
set ENVIRONMENT=
set SKIP_BUILD=false
set SKIP_TESTS=false
set VERBOSE=false
set DRY_RUN=false

REM Colors for output
set "RED=[91m"
set "GREEN=[92m"
set "YELLOW=[93m"
set "BLUE=[94m"
set "NC=[0m"

REM Function to print colored output
:print_status
echo %BLUE%[INFO]%NC% %~1
goto :eof

:print_success
echo %GREEN%[SUCCESS]%NC% %~1
goto :eof

:print_warning
echo %YELLOW%[WARNING]%NC% %~1
goto :eof

:print_error
echo %RED%[ERROR]%NC% %~1
goto :eof

REM Function to show usage
:show_usage
echo Usage: %0 [environment] [options]
echo.
echo Environments:
echo   staging      Deploy to staging environment
echo   production   Deploy to production environment
echo.
echo Options:
echo   --skip-build     Skip the build step
echo   --skip-tests     Skip the test step
echo   --verbose        Enable verbose output
echo   --dry-run        Show what would be deployed without actually deploying
echo   --help           Show this help message
echo.
echo Examples:
echo   %0 staging
echo   %0 production --skip-tests
echo   %0 staging --dry-run
goto :eof

REM Parse command line arguments
:parse_args
if "%1"=="" goto :main
if "%1"=="staging" (
    set ENVIRONMENT=staging
    shift
    goto :parse_args
)
if "%1"=="production" (
    set ENVIRONMENT=production
    shift
    goto :parse_args
)
if "%1"=="--skip-build" (
    set SKIP_BUILD=true
    shift
    goto :parse_args
)
if "%1"=="--skip-tests" (
    set SKIP_TESTS=true
    shift
    goto :parse_args
)
if "%1"=="--verbose" (
    set VERBOSE=true
    shift
    goto :parse_args
)
if "%1"=="--dry-run" (
    set DRY_RUN=true
    shift
    goto :parse_args
)
if "%1"=="--help" (
    call :show_usage
    exit /b 0
)
call :print_error "Unknown option: %1"
call :show_usage
exit /b 1

REM Function to run tests
:run_tests
if "%SKIP_TESTS%"=="true" (
    call :print_warning "Skipping tests as requested"
    exit /b 0
)

call :print_status "Running tests..."

REM Frontend tests
npm test
if !errorlevel! neq 0 (
    call :print_error "Frontend tests failed"
    exit /b 1
)

REM Backend tests
cd api-server
python -m pytest
if !errorlevel! neq 0 (
    call :print_error "Backend tests failed"
    exit /b 1
)
cd ..

call :print_success "All tests passed"
goto :eof

REM Function to build the application
:build_application
if "%SKIP_BUILD%"=="true" (
    call :print_warning "Skipping build as requested"
    exit /b 0
)

call :print_status "Building application for %ENVIRONMENT%..."

REM Set environment variables
set NODE_ENV=production
if "%ENVIRONMENT%"=="staging" (
    set VITE_APP_NAME=Astrology App (Staging)
    set VITE_API_BASE_URL=https://staging-api.astrologyapp.com/api/v1
) else if "%ENVIRONMENT%"=="production" (
    set VITE_APP_NAME=Astrology App
    set VITE_API_BASE_URL=https://api.astrologyapp.com/api/v1
)

REM Build frontend
npm run build
if !errorlevel! neq 0 (
    call :print_error "Frontend build failed"
    exit /b 1
)

REM Build backend Docker image
if "%DRY_RUN%"=="false" (
    docker build -f api-server/Dockerfile.prod -t astrology-api:%ENVIRONMENT% ./api-server
    if !errorlevel! neq 0 (
        call :print_error "Backend Docker build failed"
        exit /b 1
    )
    
    REM Build frontend Docker image
    docker build -f Dockerfile.prod -t astrology-app:%ENVIRONMENT% .
    if !errorlevel! neq 0 (
        call :print_error "Frontend Docker build failed"
        exit /b 1
    )
)

call :print_success "Application built successfully"
goto :eof

REM Function to deploy to staging
:deploy_staging
call :print_status "Deploying to staging environment..."

if "%DRY_RUN%"=="true" (
    call :print_warning "DRY RUN: Would deploy to staging"
    exit /b 0
)

REM Deploy frontend to staging
call :print_status "Deploying frontend to staging..."
REM Add your staging frontend deployment commands here

REM Deploy backend to staging
call :print_status "Deploying backend to staging..."
REM Add your staging backend deployment commands here

call :print_success "Staging deployment completed"
goto :eof

REM Function to deploy to production
:deploy_production
call :print_status "Deploying to production environment..."

if "%DRY_RUN%"=="true" (
    call :print_warning "DRY RUN: Would deploy to production"
    exit /b 0
)

REM Confirm production deployment
set /p confirm="Are you sure you want to deploy to production? (y/N): "
if /i not "%confirm%"=="y" (
    call :print_warning "Production deployment cancelled"
    exit /b 0
)

REM Deploy frontend to production
call :print_status "Deploying frontend to production..."
REM Add your production frontend deployment commands here

REM Deploy backend to production
call :print_status "Deploying backend to production..."
REM Add your production backend deployment commands here

call :print_success "Production deployment completed"
goto :eof

REM Function to build mobile app
:build_mobile
if not "%ENVIRONMENT%"=="production" exit /b 0

call :print_status "Building mobile app..."

REM Sync Capacitor
npx cap sync

REM Build Android APK
cd android
call gradlew assembleRelease
cd ..

call :print_success "Mobile app built successfully"
goto :eof

REM Main deployment flow
:main
REM Parse arguments
call :parse_args %*

REM Validate environment
if "%ENVIRONMENT%"=="" (
    call :print_error "Environment is required. Use 'staging' or 'production'."
    call :show_usage
    exit /b 1
)

call :print_status "Starting deployment to %ENVIRONMENT% environment..."

REM Run tests
call :run_tests

REM Build application
call :build_application

REM Deploy based on environment
if "%ENVIRONMENT%"=="staging" (
    call :deploy_staging
) else if "%ENVIRONMENT%"=="production" (
    call :deploy_production
    call :build_mobile
)

call :print_success "Deployment to %ENVIRONMENT% completed successfully!"

REM Show next steps
if "%ENVIRONMENT%"=="staging" (
    call :print_status "Next steps:"
    echo   1. Test the staging environment at https://staging.astrologyapp.com
    echo   2. Run performance tests and Lighthouse audit
    echo   3. If everything looks good, deploy to production
) else if "%ENVIRONMENT%"=="production" (
    call :print_status "Next steps:"
    echo   1. Test the production environment at https://astrologyapp.com
    echo   2. Monitor application performance and errors
    echo   3. Submit mobile app to app stores if needed
)

goto :eof