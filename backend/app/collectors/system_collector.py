import platform
import time
from datetime import datetime, timezone
from typing import List
import psutil

from backend.app.models.envelope import ResponseEnvelope, DataStatus
from backend.app.models.system_models import (
    SystemMetricsData,
    CpuMetrics,
    MemoryMetrics,
    DiskPartitionMetrics,
    BatteryMetrics,
)

def _format_uptime(uptime_seconds: float) -> str:
    """Formats uptime seconds into days, hours, minutes, seconds."""
    total_sec = int(uptime_seconds)
    days = total_sec // 86400
    hours = (total_sec % 86400) // 3600
    minutes = (total_sec % 3600) // 60
    seconds = total_sec % 60

    parts = []
    if days > 0:
        parts.append(f"{days}d")
    if hours > 0 or days > 0:
        parts.append(f"{hours}h")
    parts.append(f"{minutes}m")
    parts.append(f"{seconds}s")
    return " ".join(parts)

def collect_system_metrics() -> ResponseEnvelope[SystemMetricsData]:
    """
    Collects real-time CPU, RAM, Disk partitions, battery, uptime, and host info.
    All data is queried directly from psutil and the Windows OS runtime.
    """
    source = "psutil+platform"
    try:
        # 1. CPU Metrics
        overall_cpu = psutil.cpu_percent(interval=None)
        per_cpu = psutil.cpu_percent(percpu=True, interval=None)
        logical_cores = psutil.cpu_count(logical=True) or 1
        physical_cores = psutil.cpu_count(logical=False)

        freq = psutil.cpu_freq()
        freq_current = freq.current if freq else None
        freq_min = freq.min if freq else None
        freq_max = freq.max if freq else None

        cpu_data = CpuMetrics(
            overall_percent=round(overall_cpu, 1),
            per_cpu_percent=[round(p, 1) for p in per_cpu],
            logical_cores=logical_cores,
            physical_cores=physical_cores,
            frequency_current_mhz=round(freq_current, 1) if freq_current else None,
            frequency_min_mhz=round(freq_min, 1) if freq_min else None,
            frequency_max_mhz=round(freq_max, 1) if freq_max else None,
        )

        # 2. Memory Metrics
        vm = psutil.virtual_memory()
        swap = psutil.swap_memory()

        mem_data = MemoryMetrics(
            total_bytes=vm.total,
            used_bytes=vm.used,
            available_bytes=vm.available,
            free_bytes=vm.free,
            percent=round(vm.percent, 1),
            swap_total_bytes=swap.total,
            swap_used_bytes=swap.used,
            swap_percent=round(swap.percent, 1),
        )

        # 3. Disk Partitions Metrics
        disks: List[DiskPartitionMetrics] = []
        partitions = psutil.disk_partitions(all=False)
        for part in partitions:
            # Skip cd-rom or inaccessible removable drives without crashing
            device = part.device
            mount = part.mountpoint
            fstype = part.fstype
            try:
                usage = psutil.disk_usage(mount)
                disks.append(
                    DiskPartitionMetrics(
                        device=device,
                        mountpoint=mount,
                        fstype=fstype,
                        total_bytes=usage.total,
                        used_bytes=usage.used,
                        free_bytes=usage.free,
                        percent=round(usage.percent, 1),
                        accessible=True,
                        error=None,
                    )
                )
            except (PermissionError, OSError) as pe:
                disks.append(
                    DiskPartitionMetrics(
                        device=device,
                        mountpoint=mount,
                        fstype=fstype,
                        total_bytes=None,
                        used_bytes=None,
                        free_bytes=None,
                        percent=None,
                        accessible=False,
                        error=str(pe),
                    )
                )

        # 4. Battery / Power Metrics
        battery_obj = psutil.sensors_battery()
        if battery_obj:
            secs = battery_obj.secsleft
            # psutil returns -1 or -2 if unlimited or calculating
            valid_secs = secs if (secs is not None and secs > 0) else None
            
            if battery_obj.power_plugged:
                status_text = "Plugged In, Charging" if (battery_obj.percent < 100) else "Plugged In, Fully Charged"
            else:
                status_text = f"On Battery ({battery_obj.percent}%)"

            battery_data = BatteryMetrics(
                has_battery=True,
                percent=round(battery_obj.percent, 1),
                power_plugged=battery_obj.power_plugged,
                secs_left=valid_secs,
                status_text=status_text,
            )
        else:
            battery_data = BatteryMetrics(
                has_battery=False,
                percent=None,
                power_plugged=None,
                secs_left=None,
                status_text="No battery detected (Desktop or AC power)",
            )

        # 5. Uptime & Boot Time
        boot_time_ts = psutil.boot_time()
        uptime_sec = max(0.0, time.time() - boot_time_ts)
        boot_utc = datetime.fromtimestamp(boot_time_ts, tz=timezone.utc)
        uptime_fmt = _format_uptime(uptime_sec)

        # 6. System Details
        system_data = SystemMetricsData(
            cpu=cpu_data,
            memory=mem_data,
            disks=disks,
            battery=battery_data,
            uptime_seconds=round(uptime_sec, 1),
            uptime_formatted=uptime_fmt,
            boot_time_utc=boot_utc,
            hostname=platform.node(),
            os_name=platform.system(),
            os_version=f"{platform.release()} (Build {platform.version()})",
            architecture=platform.machine(),
        )

        return ResponseEnvelope.success(data=system_data, source=source)
    except Exception as e:
        return ResponseEnvelope.error_response(
            source=source,
            error_message=f"Failed to collect system metrics: {str(e)}"
        )
