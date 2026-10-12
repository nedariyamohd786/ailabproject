from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel, Field

class AdapterInfo(BaseModel):
    name: str = Field(..., description="Interface alias/name, e.g. 'Wi-Fi' or 'Ethernet'")
    description: str = Field(..., description="Physical or virtual adapter description")
    status: str = Field(..., description="Operational status, e.g. 'Up', 'Disconnected'")
    mac_address: Optional[str] = Field(None, description="Physical hardware MAC address from local adapter")
    link_speed: Optional[str] = Field(None, description="Link speed, e.g. '72.2 Mbps' or '1 Gbps'")
    is_wifi: bool = Field(False, description="Whether this is a wireless adapter")
    is_active: bool = Field(False, description="Whether this adapter is the currently active route")

class WiFiDetails(BaseModel):
    is_available: bool = Field(..., description="Whether a Wi-Fi adapter is present")
    is_connected: bool = Field(..., description="Whether Wi-Fi is actively connected to an SSID")
    adapter_name: Optional[str] = Field(None, description="Name of the Wi-Fi adapter")
    ssid: Optional[str] = Field(None, description="SSID network name")
    bssid: Optional[str] = Field(None, description="BSSID hardware address of access point")
    state: Optional[str] = Field(None, description="Connection state (e.g., 'connected', 'disconnected')")
    radio_type: Optional[str] = Field(None, description="802.11 radio protocol (e.g. 802.11n, 802.11ax)")
    authentication: Optional[str] = Field(None, description="Authentication algorithm (e.g. WPA2-Personal)")
    cipher: Optional[str] = Field(None, description="Cipher suite (e.g. CCMP)")
    signal_percent: Optional[int] = Field(None, description="Signal strength percentage (0-100)")
    channel: Optional[int] = Field(None, description="Operating channel frequency index")
    receive_rate_mbps: Optional[float] = Field(None, description="RX rate in Mbps")
    transmit_rate_mbps: Optional[float] = Field(None, description="TX rate in Mbps")

class IPConfigDetails(BaseModel):
    interface_alias: str = Field(..., description="Adapter name this IP configuration belongs to")
    ipv4_address: Optional[str] = Field(None, description="Local private IPv4 address")
    ipv6_address: Optional[str] = Field(None, description="Local IPv6 address if assigned")
    default_gateway: Optional[str] = Field(None, description="IPv4 default gateway router address")
    dns_servers: List[str] = Field(default_factory=list, description="List of configured DNS server IP addresses")

class InternetReachability(BaseModel):
    is_reachable: bool = Field(..., description="Whether external internet hosts are reachable")
    target_probed: str = Field(..., description="Endpoint tested (e.g. '1.1.1.1:53')")
    latency_ms: Optional[float] = Field(None, description="Round trip probe latency in milliseconds")
    probe_timestamp: datetime = Field(..., description="Timestamp of probe execution")
    note: str = Field("Tested independently from Wi-Fi link status", description="Clarification")

class NetworkData(BaseModel):
    active_adapter_name: Optional[str] = Field(None, description="Name of current primary network adapter")
    active_mac_address: Optional[str] = Field(None, description="MAC address of current primary network adapter")
    local_ipv4: Optional[str] = Field(None, description="Current primary local IPv4 address")
    local_ipv6: Optional[str] = Field(None, description="Current primary local IPv6 address if present")
    default_gateway: Optional[str] = Field(None, description="Current default gateway")
    dns_servers: List[str] = Field(default_factory=list, description="Active DNS servers")
    is_wifi_connected: bool = Field(..., description="True if Wi-Fi has active association")
    wifi_details: WiFiDetails = Field(..., description="Detailed Wi-Fi parameters")
    internet_reachability: InternetReachability = Field(..., description="Verified internet probe status")
    adapters: List[AdapterInfo] = Field(default_factory=list, description="All detected local network adapters")
    ip_configurations: List[IPConfigDetails] = Field(default_factory=list, description="All adapter IP configs")
