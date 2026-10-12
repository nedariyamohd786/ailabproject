from fastapi import APIRouter
from backend.app.models.envelope import ResponseEnvelope
from backend.app.models.security_models import SecurityStatusData
from backend.app.collectors.security_collector import collect_security_info

router = APIRouter(prefix="/api/security", tags=["Security"])

@router.get("", response_model=ResponseEnvelope[SecurityStatusData])
def get_security_status():
    """
    Returns actual Windows protection status:
    - Registered Antivirus products and active provider
    - Microsoft Defender real-time protection and signature version
    - Windows Firewall profiles (Domain, Private, Public)
    - Windows Update service status and latest security hotfixes
    - Truthful security synthesis
    """
    return collect_security_info()
