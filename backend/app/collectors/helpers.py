import subprocess
import socket
import time
import re
import ctypes
from datetime import datetime, timezone
from typing import Tuple, Optional
from backend.app.models.network_models import InternetReachability

def is_admin_process() -> bool:
    """Check if the current process is running with elevated administrator rights."""
    try:
        return ctypes.windll.shell32.IsUserAnAdmin() != 0
    except Exception:
        return False

def safe_run_powershell(command: str, timeout_seconds: float = 8.0) -> Tuple[bool, Optional[str], Optional[str], bool]:
    """
    Safely executes a predefined PowerShell command with strict timeout and isolation.
    Returns: (success, stdout, stderr, is_permission_error)
    """
    try:
        result = subprocess.run(
            [
                "powershell.exe",
                "-NoProfile",
                "-NonInteractive",
                "-ExecutionPolicy", "Bypass",
                "-Command", command
            ],
            capture_output=True,
            text=True,
            timeout=timeout_seconds,
            encoding="utf-8",
            errors="replace"
        )
        stdout = result.stdout.strip() if result.stdout else ""
        stderr = result.stderr.strip() if result.stderr else ""
        
        # Check for permission or access denied markers
        perm_markers = [
            "UnauthorizedAccess",
            "Access is denied",
            "PermissionDenied",
            "administrator privileges",
            "Run as administrator"
        ]
        is_permission_error = any(marker.lower() in stderr.lower() for marker in perm_markers)
        
        success = (result.returncode == 0) and not (is_permission_error and not stdout)
        return success, stdout, stderr, is_permission_error
    except subprocess.TimeoutExpired:
        return False, None, f"Command timed out after {timeout_seconds} seconds", False
    except FileNotFoundError:
        return False, None, "powershell.exe was not found in system path", False
    except Exception as e:
        return False, None, str(e), False

def check_internet_reachability(timeout: float = 2.0) -> InternetReachability:
    """
    Actively checks real internet reachability separately from Wi-Fi link status.
    Opens a lightweight TCP handshake to public DNS resolvers (port 53)
    without transferring any telemetry or user data.
    """
    targets = [("1.1.1.1", 53), ("8.8.8.8", 53), ("9.9.9.9", 53)]
    probe_ts = datetime.now(timezone.utc)
    
    for host, port in targets:
        start_time = time.perf_counter()
        sock = None
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            sock.settimeout(timeout)
            sock.connect((host, port))
            latency = (time.perf_counter() - start_time) * 1000.0
            sock.close()
            return InternetReachability(
                is_reachable=True,
                target_probed=f"{host}:{port}",
                latency_ms=round(latency, 2),
                probe_timestamp=probe_ts,
                note="Tested independently from local Wi-Fi association"
            )
        except Exception:
            if sock:
                try:
                    sock.close()
                except Exception:
                    pass
            continue
            
    return InternetReachability(
        is_reachable=False,
        target_probed="1.1.1.1:53 / 8.8.8.8:53",
        latency_ms=None,
        probe_timestamp=probe_ts,
        note="Outbound socket connections timed out or failed"
    )

def parse_powershell_date(date_str: Optional[str]) -> Optional[str]:
    """
    Parses PowerShell /Date(1234567890)/ or ISO dates into a readable ISO string.
    """
    if not date_str:
        return None
    # Check for /Date(1791619087937)/ pattern
    match = re.search(r"/Date\((\d+)\)/", str(date_str))
    if match:
        try:
            ms = int(match.group(1))
            dt = datetime.fromtimestamp(ms / 1000.0, tz=timezone.utc)
            return dt.isoformat()
        except Exception:
            return str(date_str)
    return str(date_str)
