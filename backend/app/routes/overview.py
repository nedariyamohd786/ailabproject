from fastapi import APIRouter
from backend.app.models.envelope import ResponseEnvelope
from backend.app.models.overview_models import OverviewData
from backend.app.collectors.overview_collector import collect_overview

router = APIRouter(prefix="/api/overview", tags=["Overview"])

@router.get("", response_model=ResponseEnvelope[OverviewData])
def get_dashboard_overview():
    """
    Returns executive summary of laptop health, live metrics, and security status.
    """
    return collect_overview()
