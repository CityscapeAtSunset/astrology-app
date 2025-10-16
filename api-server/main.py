from fastapi import FastAPI
import logging
import os
from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from fastapi import Request, status
from fastapi.responses import JSONResponse

# Import security configuration
from security_config import init_security, log_security_event

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Import routes
from routes import astrology, location

# Get environment
environment = os.getenv("ENVIRONMENT", "development")

app = FastAPI(
    title="Astrology API",
    description="API for astrology calculations and data",
    version="1.0.0",
    docs_url="/docs" if environment != "production" else None,
    redoc_url="/redoc" if environment != "production" else None,
)

# Initialize security
app = init_security(app, environment)

# Rate limiter
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter

@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request: Request, exc: RateLimitExceeded):
    """Handle rate limit exceeded"""
    log_security_event(
        "rate_limit_exceeded",
        {"path": str(request.url.path), "client_ip": request.client.host},
        request
    )
    return JSONResponse(
        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
        content={"detail": "Rate limit exceeded. Please try again later."},
    )

# Include routers
app.include_router(astrology.router, prefix="/api/v1/astrology", tags=["astrology"])
app.include_router(location.router, prefix="/api/v1/location", tags=["location"])

@app.get("/")
@limiter.limit("10/minute")
async def root(request: Request):
    """Root endpoint with rate limiting"""
    log_security_event(
        "root_access",
        {"path": str(request.url.path)},
        request
    )
    return {"message": "Astrology API is running"}

@app.get("/health")
@limiter.limit("30/minute")
async def health_check(request: Request):
    """Health check endpoint"""
    return {
        "status": "healthy",
        "environment": environment,
        "version": "1.0.0"
    }

@app.get("/api/health/detailed")
@limiter.limit("10/minute")
async def detailed_health_check(request: Request):
    """Detailed health check for monitoring"""
    try:
        # Check database connection
        # This would be implemented with your actual database check
        db_status = "healthy"
        
        # Check Redis connection if applicable
        redis_status = "healthy"
        
        overall_status = "healthy" if db_status == "healthy" and redis_status == "healthy" else "unhealthy"
        
        return {
            "status": overall_status,
            "environment": environment,
            "version": "1.0.0",
            "checks": {
                "database": db_status,
                "redis": redis_status
            }
        }
    except Exception as e:
        logger.error(f"Health check failed: {str(e)}")
        return JSONResponse(
            status_code=503,
            content={
                "status": "unhealthy",
                "environment": environment,
                "version": "1.0.0",
                "error": str(e)
            }
        )

# Security event logging middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):
    """Log all requests for security monitoring"""
    
    # Skip logging for health checks to reduce noise
    if "/health" not in str(request.url):
        log_security_event(
            "api_request",
            {
                "path": str(request.url.path),
                "method": request.method,
                "query_params": str(request.query_params)
            },
            request
        )
    
    response = await call_next(request)
    return response

if __name__ == "__main__":
    import uvicorn
    
    # Configure uvicorn based on environment
    if environment == "production":
        uvicorn.run(
            "main:app",
            host="0.0.0.0",
            port=8000,
            workers=4,
            log_level="info",
            access_log=False
        )
    else:
        uvicorn.run(
            app,
            host="0.0.0.0",
            port=8000,
            reload=True,
            log_level="debug"
        )