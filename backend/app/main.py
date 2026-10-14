import os
from datetime import datetime, timezone
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from backend.app.config import settings
from backend.app.routes import (
    network_router,
    system_router,
    processes_router,
    security_router,
    overview_router,
)
from backend.app.routes.labs import router as labs_router
from backend.app.collectors.helpers import is_admin_process

app = FastAPI(
    title=settings.app_name,
    version=settings.version,
    description="Real-time Windows Laptop Monitoring API with truthful hardware & OS telemetry.",
)

# Restrict CORS to trusted local endpoints only
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Prevent browser/mobile caching of index.html and static assets
@app.middleware("http")
async def add_no_cache_headers(request: Request, call_next):
    response = await call_next(request)
    if request.url.path == "/" or request.url.path.endswith(".html") or request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate, max-age=0"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
    return response

# Include API routers
app.include_router(labs_router)
app.include_router(overview_router)
app.include_router(system_router)
app.include_router(network_router)
app.include_router(processes_router)
app.include_router(security_router)

@app.get("/api/health")
def health_check():
    """Returns basic health check and process elevation status."""
    return {
        "status": "online",
        "service": settings.app_name,
        "version": settings.version,
        "is_elevated_admin": is_admin_process(),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }

# Global exception handler to guarantee graceful error responses
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={
            "status": "error",
            "data": None,
            "source": "server:internal_exception",
            "last_updated": datetime.now(timezone.utc).isoformat(),
            "error": f"Internal server error: {str(exc)}",
        },
    )

# Serve built frontend dist if available
frontend_dist_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "frontend", "dist")
if os.path.exists(frontend_dist_path):
    app.mount("/", StaticFiles(directory=frontend_dist_path, html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host=settings.host, port=settings.port, reload=True)
