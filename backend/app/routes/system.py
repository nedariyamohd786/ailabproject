from fastapi import APIRouter
from backend.app.models.envelope import ResponseEnvelope
from backend.app.models.system_models import SystemMetricsData
from backend.app.collectors.system_collector import collect_system_metrics

router = APIRouter(prefix="/api/system", tags=["System"])

@router.get("", response_model=ResponseEnvelope[SystemMetricsData])
def get_system_metrics():
    """
    Returns real-time system performance metrics:
    - CPU utilization (overall and per core)
    - RAM utilization, used, available, and swap
    - Disk partitions with capacity and free space
    - Battery charge level and AC power status
    - System uptime and platform identity
    """
    return collect_system_metrics()
