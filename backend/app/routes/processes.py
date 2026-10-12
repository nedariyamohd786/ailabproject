from typing import Optional
from fastapi import APIRouter, Query
from backend.app.models.envelope import ResponseEnvelope
from backend.app.models.process_models import ProcessListData
from backend.app.collectors.process_collector import collect_processes

router = APIRouter(prefix="/api/processes", tags=["Processes"])

@router.get("", response_model=ResponseEnvelope[ProcessListData])
def get_processes(
    sort_by: str = Query("cpu_percent", description="Sort by: cpu_percent, memory_percent, name, pid, memory_bytes"),
    order: str = Query("desc", description="Sort order: asc or desc"),
    search: Optional[str] = Query(None, description="Optional text filter on name or username"),
    limit: int = Query(100, ge=1, le=500, description="Maximum processes to return (1-500)"),
    offset: int = Query(0, ge=0, description="Offset for pagination"),
):
    """
    Returns running Windows processes with CPU and RAM usage,
    handling restricted processes safely without modifying system state.
    """
    return collect_processes(
        sort_by=sort_by,
        order=order,
        search=search,
        limit=limit,
        offset=offset
    )
