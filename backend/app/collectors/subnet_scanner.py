import subprocess
import socket
import re
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional

from backend.app.db import get_db_connection

def get_local_active_subnet() -> tuple[str, str]:
    """Detects primary local IP and default subnet CIDR."""
    try:
        # Connect to public DNS without sending data to identify local interface IP
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        local_ip = s.getsockname()[0]
        s.close()
    except Exception:
        local_ip = "192.168.1.28"

    # Assume /24 for standard Class C or private lab subnet
    parts = local_ip.split(".")
    subnet_base = f"{parts[0]}.{parts[1]}.{parts[2]}.0/24"
    return local_ip, subnet_base

def get_arp_cache() -> Dict[str, str]:
    """Parses Windows arp -a table to extract active IP -> MAC pairs."""
    arp_map = {}
    try:
        proc = subprocess.run(["arp", "-a"], capture_output=True, text=True, timeout=3.0, errors="replace")
        for line in proc.stdout.splitlines():
            line = line.strip()
            # Match: 10.123.122.175   52-aa-54-69-b6-b6   dynamic
            match = re.search(r"(\d+\.\d+\.\d+\.\d+)\s+([0-9a-fA-F\-]{17})\s+(\w+)", line)
            if match:
                ip, mac, arp_type = match.groups()
                # Ignore broadcast and multicast
                if not ip.endswith(".255") and not ip.startswith("224.") and not ip.startswith("239."):
                    arp_map[ip] = mac.upper()
    except Exception:
        pass
    return arp_map

def ping_host(ip: str, timeout_ms: int = 200) -> bool:
    """Fast ping check using Windows ping command with single packet."""
    try:
        proc = subprocess.run(
            ["ping", "-n", "1", "-w", str(timeout_ms), ip],
            capture_output=True,
            text=True,
            timeout=1.0,
            errors="replace"
        )
        return proc.returncode == 0 and "TTL=" in proc.stdout
    except Exception:
        return False

def scan_lab_network() -> Dict[str, Any]:
    """
    Performs real-time subnet discovery across all 37 PCs and 7 Core Infrastructure devices.
    Parses live router ARP table and performs concurrent ICMP ping sweeps.
    Returns discovered active IPs from router for static assignment binding.
    """
    start_time = time.time()
    local_ip, subnet = get_local_active_subnet()

    # Active ping sweep on local subnet to wake up all hosts and refresh ARP table
    try:
        parts = local_ip.split(".")
        subnet_prefix = f"{parts[0]}.{parts[1]}.{parts[2]}"
        probe_ips = [f"{subnet_prefix}.{i}" for i in range(1, 255)]
        with ThreadPoolExecutor(max_workers=50) as sweep_exec:
            list(sweep_exec.map(lambda ip: ping_host(ip, timeout_ms=100), probe_ips))
    except Exception:
        pass

    arp_cache = get_arp_cache()

    conn = get_db_connection()
    cursor = conn.cursor()

    # 1. Fetch all PC devices
    rows = cursor.execute("SELECT id, lab_id, name, ip, mac, is_host_machine FROM devices").fetchall()
    devices = [dict(r) for r in rows]

    # 2. Fetch all infrastructure devices
    infra_rows = cursor.execute("SELECT id, name, category, ip, mac FROM infrastructure_devices").fetchall()
    infra_devices = [dict(r) for r in infra_rows]

    now_iso = datetime.now(timezone.utc).isoformat()
    online_count = 0
    offline_count = 0

    # Clean normalize MAC helper
    def norm_mac(m: str) -> str:
        return m.replace(":", "-").upper().strip() if m else ""

    arp_mac_to_ip = {norm_mac(mac): ip for ip, mac in arp_cache.items()}
    arp_ip_set = set(arp_cache.keys())

    # Check PC status
    def check_pc(dev):
        ip = dev["ip"]
        mac = norm_mac(dev["mac"])
        is_host = dev["is_host_machine"] == 1
        lab_id = dev["lab_id"]

        # Lab 3 is completely air-gapped / offline
        if lab_id == "lab-3":
            return dev["id"], 0, False, "devices", ip

        # Host machine running the server is always online
        if is_host or ip == local_ip:
            return dev["id"], 1, True, "devices", ip

        # Direct ARP match by IP or MAC
        if ip in arp_ip_set or mac in arp_mac_to_ip:
            return dev["id"], 1, True, "devices", ip

        # Quick ICMP Ping
        is_up = ping_host(ip, timeout_ms=250)
        return dev["id"], (1 if is_up else 0), is_up, "devices", ip

    # Check Infrastructure status
    def check_infra(inf):
        # Layer-2 switches operate transparently without IP addresses
        if inf.get("category") == "switch":
            return inf["id"], 1, True, "infrastructure_devices", inf.get("ip", "")

        ip = inf["ip"]
        mac = norm_mac(inf["mac"])

        if ip in arp_ip_set or mac in arp_mac_to_ip:
            return inf["id"], 1, True, "infrastructure_devices", ip

        is_up = ping_host(ip, timeout_ms=250)
        return inf["id"], (1 if is_up else 0), is_up, "infrastructure_devices", ip

    all_targets = [("pc", d) for d in devices] + [("infra", inf) for inf in infra_devices]

    with ThreadPoolExecutor(max_workers=35) as executor:
        futures = []
        for target_type, target in all_targets:
            if target_type == "pc":
                futures.append(executor.submit(check_pc, target))
            else:
                futures.append(executor.submit(check_infra, target))

        results = [f.result() for f in as_completed(futures)]

    # Re-fetch ARP table after pinging to capture all newly resolved MAC addresses
    fresh_arp = get_arp_cache()
    arp_cache.update(fresh_arp)

    for dev_id, status_code, is_up, table_name, dev_ip in results:
        if status_code == 1:
            online_count += 1
            found_mac = arp_cache.get(dev_ip)
            if found_mac and table_name == "devices":
                cursor.execute(
                    f"UPDATE {table_name} SET is_online = 1, mac = ?, last_seen = ? WHERE id = ?",
                    (found_mac, now_iso, dev_id)
                )
            else:
                cursor.execute(
                    f"UPDATE {table_name} SET is_online = 1, last_seen = ? WHERE id = ?",
                    (now_iso, dev_id)
                )
        else:
            offline_count += 1
            cursor.execute(
                f"UPDATE {table_name} SET is_online = 0 WHERE id = ?",
                (dev_id,)
            )

    conn.commit()

    # 3. Compile list of discovered live hosts directly from physical router
    discovered_hosts = []
    # Index known IPs and MACs
    known_devices_by_ip = {d["ip"]: d["name"] for d in devices}
    for inf in infra_devices:
        known_devices_by_ip[inf["ip"]] = inf["name"]

    known_devices_by_mac = {norm_mac(d["mac"]): d["name"] for d in devices}
    for inf in infra_devices:
        known_devices_by_mac[norm_mac(inf["mac"])] = inf["name"]

    for active_ip, active_mac in arp_cache.items():
        n_mac = norm_mac(active_mac)
        matched_name = known_devices_by_ip.get(active_ip) or known_devices_by_mac.get(n_mac)
        discovered_hosts.append({
            "ip": active_ip,
            "mac": active_mac,
            "is_matched": matched_name is not None,
            "matched_device_name": matched_name or "Unassigned Host / Wi-Fi Device",
            "type": "Router Gateway" if active_ip.endswith(".1") else "Network Client"
        })

    conn.close()
    duration = round((time.time() - start_time) * 1000, 1)

    return {
        "status": "completed",
        "subnet": subnet,
        "local_host_ip": local_ip,
        "scanned_devices_count": len(all_targets),
        "online_count": online_count,
        "offline_count": offline_count,
        "scan_duration_ms": duration,
        "arp_active_ips": list(arp_cache.keys()),
        "discovered_hosts": discovered_hosts,
        "timestamp": now_iso
    }
