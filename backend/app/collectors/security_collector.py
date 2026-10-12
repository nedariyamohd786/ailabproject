import json
import re
from typing import List, Dict, Any, Optional
from datetime import datetime, timezone

from backend.app.models.envelope import ResponseEnvelope, DataStatus
from backend.app.models.security_models import (
    SecurityStatusData,
    AntivirusProductInfo,
    DefenderDetails,
    FirewallProfileInfo,
    WindowsUpdateInfo,
    WindowsHotfix,
    SecurityAssessment,
)
from backend.app.collectors.helpers import safe_run_powershell, parse_powershell_date

def _decode_product_state(product_state: Optional[int]) -> tuple[bool, bool]:
    """
    Decodes Windows SecurityCenter2 productState DWORD.
    Hex format: 0xXXYYZZ
    - YY: 0x10/0x11 = Active (ON), 0x00/0x01 = Inactive (OFF)
    - ZZ: 0x00 = Up-to-date, 0x10 = Out of date
    """
    if product_state is None:
        return False, False
    try:
        hex_val = f"{product_state:06x}"
        # Second byte from right (characters 2:4) indicates active state
        scanner_state = int(hex_val[2:4], 16)
        is_active = (scanner_state & 0x10) != 0
        # Lowest byte indicates definition state
        signature_state = int(hex_val[4:6], 16)
        is_up_to_date = (signature_state == 0x00)
        return is_active, is_up_to_date
    except Exception:
        # Fallback heuristic
        return (product_state > 0), True

def _format_firewall_action(action_code: Any) -> str:
    """Maps Windows firewall action code (0/1) to human readable string."""
    try:
        code = int(action_code)
        if code == 0:
            return "Block"
        elif code == 1:
            return "Allow"
        return str(action_code)
    except (ValueError, TypeError):
        return str(action_code or "Unknown")

def _format_service_status(status_code: Any) -> str:
    """Maps ServiceControllerStatus integer to text."""
    status_map = {
        1: "Stopped",
        2: "StartPending",
        3: "StopPending",
        4: "Running",
        5: "ContinuePending",
        6: "PausePending",
        7: "Paused",
    }
    try:
        return status_map.get(int(status_code), f"Status {status_code}")
    except (ValueError, TypeError):
        return str(status_code or "Unknown")

def _format_start_type(type_code: Any) -> str:
    type_map = {
        0: "Boot",
        1: "System",
        2: "Automatic",
        3: "Manual",
        4: "Disabled",
    }
    try:
        return type_map.get(int(type_code), f"Type {type_code}")
    except (ValueError, TypeError):
        return str(type_code or "Unknown")

import time

_cached_security_result: Optional[ResponseEnvelope[SecurityStatusData]] = None
_last_security_poll: float = 0.0

def collect_security_info(force_refresh: bool = False) -> ResponseEnvelope[SecurityStatusData]:
    """
    Collects real Windows security details:
    - Registered Antivirus Products from root\\SecurityCenter2
    - Microsoft Defender status from Get-MpComputerStatus
    - Windows Firewall profiles from Get-NetFirewallProfile
    - Windows Update service status and recent installed hotfixes
    - Truthful security synthesis (no false positives)
    """
    global _cached_security_result, _last_security_poll
    now = time.time()
    if not force_refresh and _cached_security_result is not None and (now - _last_security_poll) < 20.0:
        return _cached_security_result

    source = "PowerShell:SecurityCenter2+Get-MpComputerStatus+Get-NetFirewallProfile"

    sec_script = (
        "$av = @(Get-CimInstance -Namespace root/SecurityCenter2 -ClassName AntivirusProduct -ErrorAction SilentlyContinue | Select-Object displayName, instanceGuid, pathToSignedProductExe, productState)\n"
        "$fw = @(Get-NetFirewallProfile -ErrorAction SilentlyContinue | Select-Object Name, Enabled, DefaultInboundAction, DefaultOutboundAction)\n"
        "$mp = Get-MpComputerStatus -ErrorAction SilentlyContinue | Select-Object AntivirusEnabled, RealTimeProtectionEnabled, IoavProtectionEnabled, AntispywareEnabled, BehaviorMonitorEnabled, NISSignatureVersion, AVSignatureVersion, QuickScanStartTime, QuickScanEndTime, FullScanStartTime, FullScanEndTime, AntivirusSignatureLastUpdated\n"
        "$wu = Get-Service wuauserv -ErrorAction SilentlyContinue | Select-Object Status, StartType\n"
        "$hf = @(Get-HotFix -ErrorAction SilentlyContinue | Select-Object -First 5 | Select-Object HotFixID, Description, InstalledOn)\n"
        "[PSCustomObject]@{\n"
        "  AntivirusProducts = $av\n"
        "  FirewallProfiles = $fw\n"
        "  Defender = $mp\n"
        "  WindowsUpdateService = $wu\n"
        "  Hotfixes = $hf\n"
        "} | ConvertTo-Json -Depth 4 -Compress"
    )

    success, stdout, stderr, is_perm = safe_run_powershell(sec_script, timeout_seconds=15.0)

    fallback = _cached_security_result.data if _cached_security_result else None

    if is_perm:
        return ResponseEnvelope.permission_denied(
            source=source,
            reason="Administrative permissions were required to read system security configuration.",
            fallback_data=fallback
        )

    if not stdout:
        return ResponseEnvelope.error_response(
            source=source,
            error_message=f"Failed to query security status: {stderr or 'Execution failed'}",
            fallback_data=fallback
        )

    try:
        # Strip potential PowerShell error text before JSON if present
        clean_json = stdout
        json_start = clean_json.find("{")
        if json_start != -1:
            clean_json = clean_json[json_start:]
        raw = json.loads(clean_json)
    except Exception as e:
        return ResponseEnvelope.error_response(
            source=source,
            error_message=f"Failed to parse security status JSON: {str(e)}"
        )

    # 1. Antivirus Products
    raw_av = raw.get("AntivirusProducts") or []
    if isinstance(raw_av, dict):
        raw_av = [raw_av]

    av_products: List[AntivirusProductInfo] = []
    has_active_av = False
    for item in raw_av:
        dname = item.get("displayName") or "Unknown Antivirus"
        p_state = item.get("productState")
        is_act, is_up = _decode_product_state(p_state)
        if is_act:
            has_active_av = True
        av_products.append(
            AntivirusProductInfo(
                display_name=dname,
                instance_guid=item.get("instanceGuid"),
                product_state_raw=p_state,
                is_active=is_act,
                is_up_to_date=is_up,
                exe_path=item.get("pathToSignedProductExe"),
            )
        )

    # 2. Microsoft Defender details
    raw_mp = raw.get("Defender") or {}
    defender_available = bool(raw_mp and any(raw_mp.values()))

    # Check if a third party AV took precedence
    third_party_active = any(
        av.is_active and "defender" not in av.display_name.lower()
        for av in av_products
    )

    service_notes = None
    if third_party_active:
        service_notes = "A third-party antivirus is active; Microsoft Defender may run in passive/limited mode."
    elif not defender_available:
        service_notes = "Defender status could not be queried or is disabled by policy."

    defender_info = DefenderDetails(
        is_available=defender_available,
        antivirus_enabled=raw_mp.get("AntivirusEnabled"),
        realtime_protection_enabled=raw_mp.get("RealTimeProtectionEnabled"),
        ioav_protection_enabled=raw_mp.get("IoavProtectionEnabled"),
        antispyware_enabled=raw_mp.get("AntispywareEnabled"),
        behavior_monitor_enabled=raw_mp.get("BehaviorMonitorEnabled"),
        nis_signature_version=raw_mp.get("NISSignatureVersion"),
        av_signature_version=raw_mp.get("AVSignatureVersion"),
        signature_last_updated=parse_powershell_date(raw_mp.get("AntivirusSignatureLastUpdated")),
        quick_scan_start=parse_powershell_date(raw_mp.get("QuickScanStartTime")),
        quick_scan_end=parse_powershell_date(raw_mp.get("QuickScanEndTime")),
        full_scan_start=parse_powershell_date(raw_mp.get("FullScanStartTime")),
        full_scan_end=parse_powershell_date(raw_mp.get("FullScanEndTime")),
        service_notes=service_notes,
    )

    if defender_info.realtime_protection_enabled and defender_info.antivirus_enabled:
        has_active_av = True

    # 3. Firewall Profiles
    raw_fw = raw.get("FirewallProfiles") or []
    if isinstance(raw_fw, dict):
        raw_fw = [raw_fw]

    fw_profiles: List[FirewallProfileInfo] = []
    all_fw_enabled = True
    for item in raw_fw:
        name = item.get("Name") or "Unknown Profile"
        raw_en = item.get("Enabled")
        enabled = (raw_en == 1 or raw_en is True)
        if not enabled:
            all_fw_enabled = False

        in_act = _format_firewall_action(item.get("DefaultInboundAction"))
        out_act = _format_firewall_action(item.get("DefaultOutboundAction"))

        fw_profiles.append(
            FirewallProfileInfo(
                name=name,
                enabled=enabled,
                default_inbound_action=in_act,
                default_outbound_action=out_act,
            )
        )

    # 4. Windows Update
    raw_wu = raw.get("WindowsUpdateService") or {}
    wu_status = _format_service_status(raw_wu.get("Status"))
    wu_start = _format_start_type(raw_wu.get("StartType"))

    raw_hf = raw.get("Hotfixes") or []
    if isinstance(raw_hf, dict):
        raw_hf = [raw_hf]

    hotfixes: List[WindowsHotfix] = []
    for h in raw_hf:
        hid = h.get("HotFixID")
        if not hid:
            continue
        desc = h.get("Description")
        inst_on = h.get("InstalledOn")
        date_str = None
        if isinstance(inst_on, dict):
            date_str = inst_on.get("DateTime") or parse_powershell_date(inst_on.get("value"))
        elif inst_on:
            date_str = parse_powershell_date(str(inst_on))

        hotfixes.append(
            WindowsHotfix(
                hotfix_id=hid,
                description=desc,
                installed_on=date_str,
            )
        )

    update_info = WindowsUpdateInfo(
        service_status=wu_status,
        service_start_type=wu_start,
        recent_hotfixes=hotfixes,
    )

    # 5. Truthful Security Assessment (Requirement: Never use green badge unless genuinely verified!)
    observations: List[str] = []

    if has_active_av:
        active_av_names = [av.display_name for av in av_products if av.is_active] or ["Microsoft Defender"]
        observations.append(f"Antivirus active: {', '.join(active_av_names)}")
    else:
        observations.append("WARNING: No active antivirus protection verified!")

    if defender_info.is_available:
        if defender_info.realtime_protection_enabled:
            observations.append("Defender real-time monitoring is enabled.")
        else:
            observations.append("WARNING: Defender real-time monitoring is disabled!")

    if all_fw_enabled and len(fw_profiles) > 0:
        observations.append(f"All {len(fw_profiles)} Windows Firewall profiles are enabled.")
    else:
        disabled_fw = [f.name for f in fw_profiles if not f.enabled]
        observations.append(f"WARNING: Firewall profile(s) disabled: {', '.join(disabled_fw) if disabled_fw else 'None detected'}")

    if update_info.service_status == "Running":
        observations.append("Windows Update service is currently running.")
    else:
        observations.append(f"Windows Update service status: {update_info.service_status}")

    # Determine badge variant strictly:
    # 'success': Verified antivirus active + Defender real-time active (or 3rd party active) + all firewalls enabled
    # 'danger': Antivirus disabled OR firewall disabled
    # 'warning': Incomplete protection or missing telemetry
    if not has_active_av or not all_fw_enabled:
        badge_variant = "danger"
        status_label = "Protection Compromised or Disabled"
    elif not defender_info.realtime_protection_enabled and not third_party_active:
        badge_variant = "warning"
        status_label = "Real-Time Protection Disabled"
    elif has_active_av and all_fw_enabled:
        badge_variant = "success"
        status_label = "Verified Active Protection"
    else:
        badge_variant = "neutral"
        status_label = "Partially Verified"

    assessment = SecurityAssessment(
        status_label=status_label,
        badge_variant=badge_variant,
        is_antivirus_active=has_active_av,
        is_firewall_complete=all_fw_enabled,
        observations=observations,
    )

    sec_data = SecurityStatusData(
        antivirus_products=av_products,
        defender=defender_info,
        firewall_profiles=fw_profiles,
        windows_update=update_info,
        assessment=assessment,
    )

    res = ResponseEnvelope.success(data=sec_data, source=source)
    _cached_security_result = res
    _last_security_poll = time.time()
    return res
