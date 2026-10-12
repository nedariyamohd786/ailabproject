import subprocess
import re
from typing import List, Dict, Optional
from datetime import datetime, timezone
import psutil

from backend.app.models.envelope import ResponseEnvelope, DataStatus
from backend.app.models.network_models import (
    NetworkData,
    AdapterInfo,
    WiFiDetails,
    IPConfigDetails,
    InternetReachability,
)
from backend.app.collectors.helpers import check_internet_reachability

def _clean_ip(ip_raw: str) -> str:
    """Strips Windows annotations like (Preferred) and scope IDs."""
    if not ip_raw:
        return ""
    ip = re.sub(r"\(.*?\)", "", ip_raw).strip()
    return ip.split("%")[0].strip()

def _parse_netsh_wifi() -> WiFiDetails:
    """Executes netsh wlan show interfaces to retrieve real Wi-Fi link parameters."""
    try:
        proc = subprocess.run(
            ["netsh", "wlan", "show", "interfaces"],
            capture_output=True,
            text=True,
            timeout=3.0,
            encoding="utf-8",
            errors="replace"
        )
        output = proc.stdout or ""
    except Exception as e:
        return WiFiDetails(
            is_available=False,
            is_connected=False,
            state=f"Error querying wlan interface: {str(e)}"
        )

    if not output or "There is no wireless interface" in output or "hosted network status" not in output.lower():
        if "There is no wireless interface" in output:
            return WiFiDetails(
                is_available=False,
                is_connected=False,
                state="No wireless interface found"
            )

    lines = output.splitlines()
    data: Dict[str, str] = {}
    for line in lines:
        if ":" in line:
            parts = line.split(":", 1)
            key = parts[0].strip().lower()
            val = parts[1].strip()
            data[key] = val

    state = data.get("state", "").lower()
    is_connected = "connected" in state

    # Signal percentage
    signal_pct = None
    sig_match = re.search(r"(\d+)%", data.get("signal", ""))
    if sig_match:
        signal_pct = int(sig_match.group(1))

    # Link speeds
    rx_rate = None
    tx_rate = None
    try:
        if "receive rate (mbps)" in data:
            rx_rate = float(data["receive rate (mbps)"])
        if "transmit rate (mbps)" in data:
            tx_rate = float(data["transmit rate (mbps)"])
    except (ValueError, TypeError):
        pass

    # Radio channel
    channel = None
    try:
        if "channel" in data:
            channel = int(data["channel"])
    except (ValueError, TypeError):
        pass

    return WiFiDetails(
        is_available=True,
        is_connected=is_connected,
        adapter_name=data.get("name"),
        ssid=data.get("ssid") if is_connected else None,
        bssid=data.get("bssid") if is_connected else None,
        state=data.get("state", "disconnected"),
        radio_type=data.get("radio type"),
        authentication=data.get("authentication"),
        cipher=data.get("cipher"),
        signal_percent=signal_pct,
        channel=channel,
        receive_rate_mbps=rx_rate,
        transmit_rate_mbps=tx_rate,
    )

def collect_network_info() -> ResponseEnvelope[NetworkData]:
    """
    Collects complete, verified network information from Windows laptop.
    Uses native Windows commands (ipconfig /all, netsh wlan) and psutil
    to extract actual MAC addresses, local IPv4/IPv6, default gateway,
    DNS servers, and independent internet reachability.
    """
    source = "Windows:ipconfig+psutil+netsh"
    
    # 1. Run ipconfig /all
    try:
        proc = subprocess.run(
            ["ipconfig", "/all"],
            capture_output=True,
            text=True,
            timeout=4.0,
            encoding="utf-8",
            errors="replace"
        )
        if proc.returncode != 0:
            return ResponseEnvelope.error_response(
                source=source,
                error_message=f"ipconfig /all exited with error code {proc.returncode}: {proc.stderr}"
            )
        ipconfig_out = proc.stdout
    except Exception as e:
        return ResponseEnvelope.error_response(
            source=source,
            error_message=f"Failed to execute ipconfig /all: {str(e)}"
        )

    # 2. Get operational status and speed from psutil
    try:
        psutil_stats = psutil.net_if_stats()
    except Exception:
        psutil_stats = {}

    # 3. Wi-Fi details from netsh
    wifi_details = _parse_netsh_wifi()

    # 4. Independent internet reachability probe
    reachability = check_internet_reachability()

    # 5. Parse ipconfig /all blocks
    # Blocks start with "Ethernet adapter ...:" or "Wireless LAN adapter ...:"
    blocks = re.split(r"\r?\n\r?\n(?=[a-zA-Z0-9].*adapter |Windows IP Configuration)", ipconfig_out)
    
    adapters: List[AdapterInfo] = []
    ip_configs: List[IPConfigDetails] = []

    for block in blocks:
        lines = [line.rstrip() for line in block.strip().splitlines() if line.strip()]
        if not lines:
            continue
        first_line = lines[0]
        if "adapter" not in first_line.lower():
            continue

        # Extract adapter name e.g. "Wi-Fi" from "Wireless LAN adapter Wi-Fi:"
        match = re.search(r"adapter\s+([^:]+):", first_line, re.IGNORECASE)
        adapter_name = match.group(1).strip() if match else first_line.rstrip(":")

        # Parse key-values in block
        description = ""
        physical_address = None
        media_disconnected = False
        ipv4_list: List[str] = []
        ipv6_list: List[str] = []
        default_gateways: List[str] = []
        dns_servers: List[str] = []

        curr_key = None
        for line in lines[1:]:
            if ":" in line:
                parts = line.split(":", 1)
                curr_key = parts[0].replace(".", "").strip().lower()
                val = parts[1].strip()
            else:
                # Continuation of previous key (e.g. multiple DNS servers or gateways)
                val = line.strip()

            if not curr_key or not val:
                continue

            if "description" in curr_key:
                description = val
            elif "physical address" in curr_key:
                physical_address = val
            elif "media state" in curr_key and "disconnected" in val.lower():
                media_disconnected = True
            elif "ipv4 address" in curr_key:
                clean_v4 = _clean_ip(val)
                if clean_v4 and clean_v4 not in ipv4_list:
                    ipv4_list.append(clean_v4)
            elif "ipv6 address" in curr_key:
                clean_v6 = _clean_ip(val)
                if clean_v6 and clean_v6 not in ipv6_list:
                    ipv6_list.append(clean_v6)
            elif "default gateway" in curr_key:
                clean_gw = _clean_ip(val)
                if clean_gw and clean_gw not in default_gateways:
                    default_gateways.append(clean_gw)
            elif "dns servers" in curr_key:
                clean_dns = _clean_ip(val)
                if clean_dns and clean_dns not in dns_servers:
                    dns_servers.append(clean_dns)

        # Operational status and link speed from psutil
        stat = psutil_stats.get(adapter_name)
        if stat:
            status = "Up" if stat.isup else "Disconnected"
            speed = f"{stat.speed} Mbps" if stat.speed > 0 else "0 bps"
        else:
            status = "Disconnected" if media_disconnected else ("Up" if ipv4_list else "Unknown")
            speed = None

        is_wifi = "wireless" in first_line.lower() or "wi-fi" in adapter_name.lower() or "802.11" in description.lower()

        adapters.append(
            AdapterInfo(
                name=adapter_name,
                description=description or adapter_name,
                status=status,
                mac_address=physical_address,
                link_speed=speed,
                is_wifi=is_wifi,
                is_active=False
            )
        )

        # Non-APIPA IPv4 preferred
        primary_v4 = next((ip for ip in ipv4_list if not ip.startswith("169.254.") and ip != "127.0.0.1"), None)
        if not primary_v4 and ipv4_list:
            primary_v4 = ipv4_list[0]

        # Global unicast IPv6 preferred
        primary_v6 = next((ip for ip in ipv6_list if not ip.lower().startswith("fe80:") and ip != "::1"), None)
        if not primary_v6 and ipv6_list:
            primary_v6 = ipv6_list[0]

        # Primary IPv4 gateway preferred
        primary_gw = next((gw for gw in default_gateways if "." in gw), None)
        if not primary_gw and default_gateways:
            primary_gw = default_gateways[0]

        if primary_v4 or primary_v6 or primary_gw or dns_servers:
            ip_configs.append(
                IPConfigDetails(
                    interface_alias=adapter_name,
                    ipv4_address=primary_v4,
                    ipv6_address=primary_v6,
                    default_gateway=primary_gw,
                    dns_servers=dns_servers
                )
            )

    # Correlate active adapter:
    # Find adapter that has status 'Up' (or active IP) and a Default Gateway
    active_adapter_name = None
    active_mac = None
    active_ipv4 = None
    active_ipv6 = None
    active_gateway = None
    active_dns: List[str] = []

    # Map adapter name to IPConfig
    ip_map = {cfg.interface_alias.lower(): cfg for cfg in ip_configs}

    # Pass 1: adapter with default gateway
    for ad in adapters:
        cfg = ip_map.get(ad.name.lower())
        if cfg and cfg.default_gateway and ad.status == "Up":
            active_adapter_name = ad.name
            active_mac = ad.mac_address
            active_ipv4 = cfg.ipv4_address
            active_ipv6 = cfg.ipv6_address
            active_gateway = cfg.default_gateway
            active_dns = cfg.dns_servers
            ad.is_active = True
            break

    # Pass 2: Wi-Fi connected if active Wi-Fi has IP
    if not active_adapter_name and wifi_details.is_connected:
        for ad in adapters:
            if ad.is_wifi:
                cfg = ip_map.get(ad.name.lower())
                if cfg and cfg.ipv4_address:
                    active_adapter_name = ad.name
                    active_mac = ad.mac_address
                    active_ipv4 = cfg.ipv4_address
                    active_ipv6 = cfg.ipv6_address
                    active_gateway = cfg.default_gateway
                    active_dns = cfg.dns_servers
                    ad.is_active = True
                    break

    # Pass 3: Any adapter with status 'Up' and valid non-APIPA IPv4
    if not active_adapter_name:
        for ad in adapters:
            if ad.status == "Up":
                cfg = ip_map.get(ad.name.lower())
                if cfg and cfg.ipv4_address and not cfg.ipv4_address.startswith("169.254."):
                    active_adapter_name = ad.name
                    active_mac = ad.mac_address
                    active_ipv4 = cfg.ipv4_address
                    active_ipv6 = cfg.ipv6_address
                    active_gateway = cfg.default_gateway
                    active_dns = cfg.dns_servers
                    ad.is_active = True
                    break

    net_data = NetworkData(
        active_adapter_name=active_adapter_name,
        active_mac_address=active_mac,
        local_ipv4=active_ipv4,
        local_ipv6=active_ipv6,
        default_gateway=active_gateway,
        dns_servers=active_dns,
        is_wifi_connected=wifi_details.is_connected,
        wifi_details=wifi_details,
        internet_reachability=reachability,
        adapters=adapters,
        ip_configurations=ip_configs
    )

    return ResponseEnvelope.success(data=net_data, source=source)
