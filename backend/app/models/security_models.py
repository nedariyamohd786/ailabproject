from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel, Field

class AntivirusProductInfo(BaseModel):
    display_name: str = Field(..., description="Registered AV name e.g. Windows Defender, Norton, McAfee")
    instance_guid: Optional[str] = Field(None, description="SecurityCenter instance GUID")
    product_state_raw: Optional[int] = Field(None, description="Raw productState DWORD from WMI")
    is_active: bool = Field(..., description="Whether this antivirus product is actively providing protection")
    is_up_to_date: bool = Field(..., description="Whether definition signatures are reported up to date")
    exe_path: Optional[str] = Field(None, description="Path to signed product executable")

class DefenderDetails(BaseModel):
    is_available: bool = Field(..., description="Whether Microsoft Defender cmdlets are accessible")
    antivirus_enabled: Optional[bool] = Field(None, description="Whether Defender AV engine is enabled")
    realtime_protection_enabled: Optional[bool] = Field(None, description="Real-time on-access scanning enabled")
    ioav_protection_enabled: Optional[bool] = Field(None, description="IE/Edge download and attachment protection")
    antispyware_enabled: Optional[bool] = Field(None, description="Antispyware protection enabled")
    behavior_monitor_enabled: Optional[bool] = Field(None, description="Behavior monitoring heuristic protection")
    nis_signature_version: Optional[str] = Field(None, description="Network Inspection System signature version")
    av_signature_version: Optional[str] = Field(None, description="Antivirus signature version")
    signature_last_updated: Optional[str] = Field(None, description="Timestamp signature was last updated")
    quick_scan_start: Optional[str] = Field(None, description="Last quick scan start timestamp")
    quick_scan_end: Optional[str] = Field(None, description="Last quick scan completion timestamp")
    full_scan_start: Optional[str] = Field(None, description="Last full scan start timestamp")
    full_scan_end: Optional[str] = Field(None, description="Last full scan completion timestamp")
    service_notes: Optional[str] = Field(None, description="Notes on Defender status or third-party override")

class FirewallProfileInfo(BaseModel):
    name: str = Field(..., description="Profile name: Domain, Private, or Public")
    enabled: bool = Field(..., description="Whether this firewall profile is active and enabled")
    default_inbound_action: str = Field(..., description="Inbound rule policy: Block, Allow, etc.")
    default_outbound_action: str = Field(..., description="Outbound rule policy: Allow, Block, etc.")

class WindowsHotfix(BaseModel):
    hotfix_id: str = Field(..., description="KB article ID, e.g. KB5016705")
    description: Optional[str] = Field(None, description="Update classification e.g. Security Update")
    installed_on: Optional[str] = Field(None, description="Date update was installed")

class WindowsUpdateInfo(BaseModel):
    service_status: str = Field(..., description="Status of wuauserv service: Running, Stopped, etc.")
    service_start_type: Optional[str] = Field(None, description="Startup type e.g. Manual, Automatic")
    recent_hotfixes: List[WindowsHotfix] = Field(default_factory=list, description="Recently installed updates")

class SecurityAssessment(BaseModel):
    status_label: str = Field(..., description="Descriptive status: e.g. 'Active Protection Verified', 'Action Required'")
    badge_variant: str = Field(..., description="'success', 'warning', 'danger', 'neutral'")
    is_antivirus_active: bool = Field(..., description="At least one verified antivirus is actively protecting")
    is_firewall_complete: bool = Field(..., description="All accessible firewall profiles are enabled")
    observations: List[str] = Field(default_factory=list, description="Truthful diagnostic breakdown")

class SecurityStatusData(BaseModel):
    antivirus_products: List[AntivirusProductInfo] = Field(default_factory=list, description="Products from SecurityCenter2")
    defender: DefenderDetails = Field(..., description="Microsoft Defender specific status")
    firewall_profiles: List[FirewallProfileInfo] = Field(default_factory=list, description="Windows Firewall profiles")
    windows_update: WindowsUpdateInfo = Field(..., description="Windows Update and hotfixes status")
    assessment: SecurityAssessment = Field(..., description="Verifiable security synthesis")
