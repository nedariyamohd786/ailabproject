from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel, Field

class OverviewAlert(BaseModel):
    level: str = Field(..., description="'warning', 'danger', 'info'")
    category: str = Field(..., description="'system', 'network', 'security'")
    title: str = Field(..., description="Alert headline")
    description: str = Field(..., description="Actionable detail")

class OverviewData(BaseModel):
    hostname: str
    os_name: str
    os_version: str
    uptime_formatted: str
    cpu_percent: float
    memory_percent: float
    primary_disk_percent: Optional[float] = None
    battery_percent: Optional[float] = None
    battery_plugged: Optional[bool] = None
    active_adapter_name: Optional[str] = None
    local_ipv4: Optional[str] = None
    is_wifi_connected: bool
    wifi_ssid: Optional[str] = None
    is_internet_reachable: bool
    antivirus_name: Optional[str] = None
    antivirus_active: bool
    firewall_all_enabled: bool
    security_badge: str
    security_label: str
    alerts: List[OverviewAlert] = Field(default_factory=list)
