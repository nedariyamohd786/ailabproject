from fastapi import APIRouter
from backend.app.models.envelope import ResponseEnvelope
from backend.app.models.network_models import NetworkData
from backend.app.collectors.network_collector import collect_network_info

router = APIRouter(prefix="/api/network", tags=["Network"])

@router.get("", response_model=ResponseEnvelope[NetworkData])
def get_network_status():
    """
    Returns actual network connectivity details:
    - Active network adapter and physical MAC address
    - Local IPv4 and IPv6 addresses
    - Default gateway and DNS servers
    - Wi-Fi SSID, signal strength, channel, and link rates
    - Independent internet reachability verification
    """
    return collect_network_info()
