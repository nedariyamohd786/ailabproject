from typing import List, Optional
from datetime import datetime, timezone

from backend.app.models.envelope import ResponseEnvelope, DataStatus
from backend.app.models.overview_models import OverviewData, OverviewAlert
from backend.app.collectors.network_collector import collect_network_info
from backend.app.collectors.system_collector import collect_system_metrics
from backend.app.collectors.security_collector import collect_security_info

def collect_overview() -> ResponseEnvelope[OverviewData]:
    """
    Synthesizes executive overview metrics and active alerts across
    System, Network, and Security subsystems.
    """
    source = "synthesis:system+network+security"

    sys_res = collect_system_metrics()
    net_res = collect_network_info()
    sec_res = collect_security_info()

    alerts: List[OverviewAlert] = []

    # System metrics extraction
    hostname = "Unknown Host"
    os_name = "Windows"
    os_version = ""
    uptime_fmt = "Unknown"
    cpu_pct = 0.0
    mem_pct = 0.0
    primary_disk_pct = None
    bat_pct = None
    bat_plugged = None

    if sys_res.data:
        sd = sys_res.data
        hostname = sd.hostname
        os_name = sd.os_name
        os_version = sd.os_version
        uptime_fmt = sd.uptime_formatted
        cpu_pct = sd.cpu.overall_percent
        mem_pct = sd.memory.percent
        if sd.disks:
            primary_disk = next((d for d in sd.disks if "c:" in d.device.lower()), sd.disks[0])
            primary_disk_pct = primary_disk.percent
        if sd.battery.has_battery:
            bat_pct = sd.battery.percent
            bat_plugged = sd.battery.power_plugged

        # Alerts for system
        if cpu_pct >= 90.0:
            alerts.append(
                OverviewAlert(
                    level="warning",
                    category="system",
                    title="High CPU Utilization",
                    description=f"Overall CPU load is currently at {cpu_pct}%.",
                )
            )
        if mem_pct >= 85.0:
            alerts.append(
                OverviewAlert(
                    level="warning",
                    category="system",
                    title="Elevated Memory Usage",
                    description=f"RAM consumption is at {mem_pct}%.",
                )
            )
        if primary_disk_pct and primary_disk_pct >= 85.0:
            alerts.append(
                OverviewAlert(
                    level="warning",
                    category="system",
                    title="System Drive Capacity Alert",
                    description=f"Primary drive C: is at {primary_disk_pct}% capacity.",
                )
            )
        if sd.battery.has_battery and not bat_plugged and bat_pct and bat_pct <= 20.0:
            alerts.append(
                OverviewAlert(
                    level="danger",
                    category="system",
                    title="Low Battery Warning",
                    description=f"Battery level is at {bat_pct}% on battery power.",
                )
            )

    # Network extraction
    active_adapter = None
    local_ip = None
    is_wifi = False
    wifi_ssid = None
    is_internet = False

    if net_res.data:
        nd = net_res.data
        active_adapter = nd.active_adapter_name
        local_ip = nd.local_ipv4
        is_wifi = nd.is_wifi_connected
        wifi_ssid = nd.wifi_details.ssid
        is_internet = nd.internet_reachability.is_reachable

        if not is_internet:
            alerts.append(
                OverviewAlert(
                    level="danger",
                    category="network",
                    title="Internet Unreachable",
                    description="Outbound internet connection test failed or timed out.",
                )
            )
        elif not is_wifi and active_adapter:
            alerts.append(
                OverviewAlert(
                    level="info",
                    category="network",
                    title="Wired or Cellular Route Active",
                    description=f"Current network route is through {active_adapter}.",
                )
            )

    # Security extraction
    av_name = "None"
    av_active = False
    fw_all_en = False
    sec_badge = "neutral"
    sec_label = "Unverified"

    if sec_res.data:
        secd = sec_res.data
        sec_badge = secd.assessment.badge_variant
        sec_label = secd.assessment.status_label
        av_active = secd.assessment.is_antivirus_active
        fw_all_en = secd.assessment.is_firewall_complete

        active_avs = [a.display_name for a in secd.antivirus_products if a.is_active]
        if active_avs:
            av_name = ", ".join(active_avs)
        elif secd.defender.antivirus_enabled:
            av_name = "Microsoft Defender"

        if not av_active:
            alerts.append(
                OverviewAlert(
                    level="danger",
                    category="security",
                    title="Antivirus Protection Disabled",
                    description="No verified active antivirus protection was detected.",
                )
            )
        if not fw_all_en:
            alerts.append(
                OverviewAlert(
                    level="danger",
                    category="security",
                    title="Firewall Profile Inactive",
                    description="One or more Windows Firewall profiles are disabled.",
                )
            )

    overview = OverviewData(
        hostname=hostname,
        os_name=os_name,
        os_version=os_version,
        uptime_formatted=uptime_fmt,
        cpu_percent=cpu_pct,
        memory_percent=mem_pct,
        primary_disk_percent=primary_disk_pct,
        battery_percent=bat_pct,
        battery_plugged=bat_plugged,
        active_adapter_name=active_adapter,
        local_ipv4=local_ip,
        is_wifi_connected=is_wifi,
        wifi_ssid=wifi_ssid,
        is_internet_reachable=is_internet,
        antivirus_name=av_name,
        antivirus_active=av_active,
        firewall_all_enabled=fw_all_en,
        security_badge=sec_badge,
        security_label=sec_label,
        alerts=alerts,
    )

    return ResponseEnvelope.success(data=overview, source=source)
