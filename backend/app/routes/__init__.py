from backend.app.routes.network import router as network_router
from backend.app.routes.system import router as system_router
from backend.app.routes.processes import router as processes_router
from backend.app.routes.security import router as security_router
from backend.app.routes.overview import router as overview_router

__all__ = [
    "network_router",
    "system_router",
    "processes_router",
    "security_router",
    "overview_router",
]
