"""
API Key Authentication Middleware.
Pass API key in header: X-API-Key: <key>
Skips auth when API_KEYS env var is empty (auth disabled).
"""

from fastapi import HTTPException, Request
from starlette.middleware.base import BaseHTTPMiddleware
import os

_VALID_KEYS: set = set()
_api_keys_loaded = False

def _get_valid_keys() -> set:
    global _VALID_KEYS, _api_keys_loaded
    if not _api_keys_loaded:
        _VALID_KEYS = set(k.strip() for k in os.environ.get("API_KEYS", "").split(",") if k.strip())
        _api_keys_loaded = True
    return _VALID_KEYS

PUBLIC_PATHS = {"/health", "/info", "/docs", "/redoc", "/openapi.json"}


class APIKeyAuthMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        valid_keys = _get_valid_keys()

        # Auth disabled — no keys configured
        if not valid_keys:
            return await call_next(request)

        # Skip auth for public paths
        if any(request.url.path.startswith(p) for p in PUBLIC_PATHS):
            return await call_next(request)

        api_key = request.headers.get("x-api-key")
        if not api_key or api_key not in valid_keys:
            raise HTTPException(401, "Invalid or missing API key")

        return await call_next(request)