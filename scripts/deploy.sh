#!/bin/bash

# Astrology App Deployment Script
# Usage: ./scripts/deploy.sh [environment] [options]

set -e

# Default values
ENVIRONMENT=""
SKIP_BUILD=false
SKIP_TESTS=false
VERBOSE=false
DRY_RUN=false

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to show usage
show_usage() {
    echo "Usage: $0 [environment] [options]"
    echo ""
    echo "Environments:"
    echo "  staging      Deploy to staging environment"
    echo "  production   Deploy to production environment"
    echo ""
    echo "Options:"
    echo "  --skip-build     Skip the build step"
    echo "  --skip-tests     Skip the test step"
    echo "  --verbose        Enable verbose output"
    echo "  --dry-run        Show what would be deployed without actually deploying"
    echo "  --help           Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 staging"
    echo "  $0 production --skip-tests"
    echo "  $0 staging --dry-run"
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        staging|production)
            ENVIRONMENT="$1"
            shift
            ;;
        --skip-build)
            SKIP_BUILD=true
            shift
            ;;
        --skip-tests)
            SKIP_TESTS=true
            shift
            ;;
        --verbose)
            VERBOSE=true
            shift
            ;;
        --dry-run)
            DRY_RUN=true
            shift
            ;;
        --help)
            show_usage
            exit 0
            ;;
        *)
            print_error "Unknown option: $1"
            show_usage
            exit 1
            ;;
    esac
done

# Validate environment
if [[ -z "$ENVIRONMENT" ]]; then
    print_error "Environment is required. Use 'staging' or 'production'."
    show_usage
    exit 1
fi

# Function to run tests
run_tests() {
    if [[ "$SKIP_TESTS" == true ]]; then
        print_warning "Skipping tests as requested"
        return 0
    fi

    print_status "Running tests..."
    
    # Frontend tests
    npm test
    if [[ $? -ne 0 ]]; then
        print_error "Frontend tests failed"
        exit 1
    fi
    
    # Backend tests
    cd api-server
    python -m pytest
    if [[ $? -ne 0 ]]; then
        print_error "Backend tests failed"
        exit 1
    fi
    cd ..
    
    print_success "All tests passed"
}

# Function to build the application
build_application() {
    if [[ "$SKIP_BUILD" == true ]]; then
        print_warning "Skipping build as requested"
        return 0
    fi

    print_status "Building application for $ENVIRONMENT..."
    
    # Set environment variables
    export NODE_ENV=production
    if [[ "$ENVIRONMENT" == "staging" ]]; then
        export VITE_APP_NAME="Astrology App (Staging)"
        export VITE_API_BASE_URL="https://staging-api.astrologyapp.com/api/v1"
    elif [[ "$ENVIRONMENT" == "production" ]]; then
        export VITE_APP_NAME="Astrology App"
        export VITE_API_BASE_URL="https://api.astrologyapp.com/api/v1"
    fi
    
    # Build frontend
    npm run build
    if [[ $? -ne 0 ]]; then
        print_error "Frontend build failed"
        exit 1
    fi
    
    # Build backend Docker image
    if [[ "$DRY_RUN" == false ]]; then
        docker build -f api-server/Dockerfile.prod -t astrology-api:$ENVIRONMENT ./api-server
        if [[ $? -ne 0 ]]; then
            print_error "Backend Docker build failed"
            exit 1
        fi
        
        # Build frontend Docker image
        docker build -f Dockerfile.prod -t astrology-app:$ENVIRONMENT .
        if [[ $? -ne 0 ]]; then
            print_error "Frontend Docker build failed"
            exit 1
        fi
    fi
    
    print_success "Application built successfully"
}

# Function to deploy to staging
deploy_staging() {
    print_status "Deploying to staging environment..."
    
    if [[ "$DRY_RUN" == true ]]; then
        print_warning "DRY RUN: Would deploy to staging"
        return 0
    fi
    
    # Deploy frontend to staging
    print_status "Deploying frontend to staging..."
    # Add your staging frontend deployment commands here
    # Example: aws s3 sync dist/ s3://staging-astrology-app --delete
    
    # Deploy backend to staging
    print_status "Deploying backend to staging..."
    # Add your staging backend deployment commands here
    # Example: docker-compose -f docker-compose.staging.yml up -d
    
    print_success "Staging deployment completed"
}

# Function to deploy to production
deploy_production() {
    print_status "Deploying to production environment..."
    
    if [[ "$DRY_RUN" == true ]]; then
        print_warning "DRY RUN: Would deploy to production"
        return 0
    fi
    
    # Confirm production deployment
    read -p "Are you sure you want to deploy to production? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        print_warning "Production deployment cancelled"
        exit 0
    fi
    
    # Deploy frontend to production
    print_status "Deploying frontend to production..."
    # Add your production frontend deployment commands here
    # Example: aws s3 sync dist/ s3://production-astrology-app --delete
    
    # Deploy backend to production
    print_status "Deploying backend to production..."
    # Add your production backend deployment commands here
    # Example: docker-compose -f docker-compose.prod.yml up -d
    
    print_success "Production deployment completed"
}

# Function to build mobile app
build_mobile() {
    if [[ "$ENVIRONMENT" != "production" ]]; then
        return 0
    fi
    
    print_status "Building mobile app..."
    
    # Sync Capacitor
    npx cap sync
    
    # Build Android APK
    cd android
    ./gradlew assembleRelease
    cd ..
    
    print_success "Mobile app built successfully"
}

# Main deployment flow
main() {
    print_status "Starting deployment to $ENVIRONMENT environment..."
    
    # Run tests
    run_tests
    
    # Build application
    build_application
    
    # Deploy based on environment
    if [[ "$ENVIRONMENT" == "staging" ]]; then
        deploy_staging
    elif [[ "$ENVIRONMENT" == "production" ]]; then
        deploy_production
        build_mobile
    fi
    
    print_success "Deployment to $ENVIRONMENT completed successfully!"
    
    # Show next steps
    if [[ "$ENVIRONMENT" == "staging" ]]; then
        print_status "Next steps:"
        echo "  1. Test the staging environment at https://staging.astrologyapp.com"
        echo "  2. Run performance tests and Lighthouse audit"
        echo "  3. If everything looks good, deploy to production"
    elif [[ "$ENVIRONMENT" == "production" ]]; then
        print_status "Next steps:"
        echo "  1. Test the production environment at https://astrologyapp.com"
        echo "  2. Monitor application performance and errors"
        echo "  3. Submit mobile app to app stores if needed"
    fi
}

# Run main function
main