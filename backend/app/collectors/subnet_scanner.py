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
        local_ip = "10.123.122.119"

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
    Performs real-time subnet discovery and updates the 37 Lab PCs in the SQLite DB.
    Preserves all hardware specifications so even when a device is offline,
    its full details (Processor, RAM, Storage, MAC) remain viewable.
    """
    start_time = time.time()
    local_ip, subnet = get_local_active_subnet()
    arp_cache = get_arp_cache()

    conn = get_db_connection()
    cursor = conn.cursor()

    # Fetch all devices
    rows = cursor.execute("SELECT id, lab_id, name, ip, mac, is_host_machine FROM devices").fetchall()
    devices = [dict(r) for r in rows]

    online_count = 0
    offline_count = 0
    now_iso = datetime.now(timezone.utc).isoformat()

    def check_device(dev):
        ip = dev["ip"]
        is_host = dev["is_host_machine"] == 1
        lab_id = dev["lab_id"]

        # If Lab 3 (Air-Gapped / Offline), keep it marked as offline
        if lab_id == "lab-3":
            return dev["id"], 0, False

        # Host machine is always online!
        if is_host or ip == local_ip:
            return dev["id"], 1, True

        # Check ARP cache first (fastest, indicates active recent traffic)
        if ip in arp_cache:
            return dev["id"], 1, True

        # Quick Ping
        is_up = ping_host(ip, timeout_ms=150)
        return dev["id"], (1 if is_up else 0), is_up

    # Parallel ping checks across up to 30 threads for speed (< 2 seconds total)
    with ThreadPoolExecutor(max_workers=30) as executor:
        futures = {executor.submit(check_device, d): d for d in devices}
        for future in as_completed(futures):
            dev_id, status_code, is_up = future.result()
            if status_code == 1:
                online_count += 1
                cursor.execute(
                    "UPDATE devices SET is_online = 1, last_seen = ? WHERE id = ?",
                    (now_iso, dev_id)
                )
            else:
                offline_count += 1
                # Update status but keep all hardware specs intact!
                cursor.execute(
                    "UPDATE devices SET is_online = 0 WHERE id = ?",
                    (dev_id,)
                )

    conn.commit()
    conn.close()

    duration = round((time.time() - start_time) * 1000, 1)

    return {
        "status": "completed",
        "subnet": subnet,
        "local_host_ip": local_ip,
        "scanned_devices_count": len(devices),
        "online_count": online_count,
        "offline_count": offline_count,
        "scan_duration_ms": duration,
        "arp_active_ips": list(arp_cache.keys()),
        "timestamp": now_iso
    }
