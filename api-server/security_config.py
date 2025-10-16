"""
Security configuration for the Astrology API Server
"""

import os
from typing import List, Dict, Any
from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.middleware.httpsredirect import HTTPSRedirectMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from starlette.middleware.base import BaseHTTPMiddleware
import secrets
import time
import logging

# Security settings
class SecuritySettings:
    """Security configuration settings"""
    
    # CORS settings
    CORS_ORIGINS: List[str] = [
        "https://astrologyapp.com",
        "https://www.astrologyapp.com",
        "https://staging.astrologyapp.com"
    ]
    
    CORS_ALLOW_CREDENTIALS: bool = True
    CORS_ALLOW_METHODS: List[str] = ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
    CORS_ALLOW_HEADERS: List[str] = ["*"]
    
    # Trusted hosts
    TRUSTED_HOSTS: List[str] = [
        "astrologyapp.com",
        "www.astrologyapp.com",
        "api.astrologyapp.com",
        "staging.astrologyapp.com",
        "localhost",
        "127.0.0.1"
    ]
    
    # Rate limiting
    RATE_LIMIT_REQUESTS: int = 100
    RATE_LIMIT_WINDOW: int = 60  # seconds
    
    # Security headers
    SECURITY_HEADERS: Dict[str, str] = {
        "X-Frame-Options": "DENY",
        "X-Content-Type-Options": "nosniff",
        "X-XSS-Protection": "1; mode=block",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
        "Content-Security-Policy": (
            "default-src 'self'; "
            "script-src 'self' 'unsafe-inline'; "
            "style-src 'self' 'unsafe-inline'; "
            "img-src 'self' data: https:; "
            "font-src 'self' data:; "
            "connect-src 'self'; "
            "frame-ancestors 'none'; "
            "base-uri 'self'; "
            "form-action 'self'"
        )
    }
    
    # Session security
    SESSION_COOKIE_SECURE: bool = True
    SESSION_COOKIE_HTTPONLY: bool = True
    SESSION_COOKIE_SAMESITE: str = "strict"
    
    # Token security
    JWT_SECRET_KEY: str = os.getenv("JWT_SECRET_KEY", secrets.token_urlsafe(32))
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 30
    
    # Password requirements
    PASSWORD_MIN_LENGTH: int = 8
    PASSWORD_REQUIRE_UPPERCASE: bool = True
    PASSWORD_REQUIRE_LOWERCASE: bool = True
    PASSWORD_REQUIRE_NUMBERS: bool = True
    PASSWORD_REQUIRE_SYMBOLS: bool = True


# Rate limiter
limiter = Limiter(key_func=get_remote_address)

# Security middleware
class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Add security headers to all responses"""
    
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        
        # Add security headers
        for header, value in SecuritySettings.SECURITY_HEADERS.items():
            response.headers[header] = value
        
        # Remove server information
        response.headers["Server"] = "AstrologyAPI"
        
        return response


class TimingMiddleware(BaseHTTPMiddleware):
    """Add response time header"""
    
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        response = await call_next(request)
        process_time = time.time() - start_time
        response.headers["X-Process-Time"] = str(process_time)
        return response


class SecurityMiddleware:
    """Configure security middleware for FastAPI"""
    
    @staticmethod
    def configure(app: FastAPI, environment: str = "production"):
        """Configure security middleware based on environment"""
        
        # Trusted hosts
        if environment == "production":
            app.add_middleware(
                TrustedHostMiddleware,
                allowed_hosts=SecuritySettings.TRUSTED_HOSTS
            )
            
            # Force HTTPS in production
            app.add_middleware(HTTPSRedirectMiddleware)
        
        # CORS configuration
        app.add_middleware(
            CORSMiddleware,
            allow_origins=SecuritySettings.CORS_ORIGINS,
            allow_credentials=SecuritySettings.CORS_ALLOW_CREDENTIALS,
            allow_methods=SecuritySettings.CORS_ALLOW_METHODS,
            allow_headers=SecuritySettings.CORS_ALLOW_HEADERS
        )
        
        # Security headers
        app.add_middleware(SecurityHeadersMiddleware)
        
        # Gzip compression
        app.add_middleware(GZipMiddleware, minimum_size=1000)
        
        # Timing
        app.add_middleware(TimingMiddleware)
        
        # Rate limiting
        app.state.limiter = limiter
        app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
        
        return app


# Password validation
def validate_password(password: str) -> Dict[str, Any]:
    """Validate password against security requirements"""
    
    errors = []
    
    if len(password) < SecuritySettings.PASSWORD_MIN_LENGTH:
        errors.append(f"Password must be at least {SecuritySettings.PASSWORD_MIN_LENGTH} characters long")
    
    if SecuritySettings.PASSWORD_REQUIRE_UPPERCASE and not any(c.isupper() for c in password):
        errors.append("Password must contain at least one uppercase letter")
    
    if SecuritySettings.PASSWORD_REQUIRE_LOWERCASE and not any(c.islower() for c in password):
        errors.append("Password must contain at least one lowercase letter")
    
    if SecuritySettings.PASSWORD_REQUIRE_NUMBERS and not any(c.isdigit() for c in password):
        errors.append("Password must contain at least one number")
    
    if SecuritySettings.PASSWORD_REQUIRE_SYMBOLS and not any(c in "!@#$%^&*()_+-=[]{}|;:,.<>?" for c in password):
        errors.append("Password must contain at least one special character")
    
    return {
        "valid": len(errors) == 0,
        "errors": errors
    }


# Input sanitization
def sanitize_input(input_string: str) -> str:
    """Basic input sanitization"""
    
    if not input_string:
        return ""
    
    # Remove potentially dangerous characters
    dangerous_chars = ["<", ">", "&", "\"", "'", "/", "\\"]
    for char in dangerous_chars:
        input_string = input_string.replace(char, "")
    
    return input_string.strip()


# Security logging
def setup_security_logging():
    """Configure security-specific logging"""
    
    logger = logging.getLogger("security")
    logger.setLevel(logging.INFO)
    
    # Create handler
    handler = logging.StreamHandler()
    handler.setLevel(logging.INFO)
    
    # Create formatter
    formatter = logging.Formatter(
        '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    )
    handler.setFormatter(formatter)
    
    # Add handler to logger
    logger.addHandler(handler)
    
    return logger


# Security event logging
def log_security_event(event_type: str, details: Dict[str, Any], request: Request = None):
    """Log security events"""
    
    logger = logging.getLogger("security")
    
    log_data = {
        "event_type": event_type,
        "timestamp": time.time(),
        "details": details
    }
    
    if request:
        log_data["request"] = {
            "client_ip": request.client.host if request.client else "unknown",
            "user_agent": request.headers.get("user-agent", "unknown"),
            "method": request.method,
            "url": str(request.url)
        }
    
    logger.info(f"Security event: {event_type}", extra=log_data)


# Initialize security settings
def init_security(app: FastAPI, environment: str = "production"):
    """Initialize security configuration"""
    
    # Configure middleware
    SecurityMiddleware.configure(app, environment)
    
    # Setup logging
    setup_security_logging()
    
    return app