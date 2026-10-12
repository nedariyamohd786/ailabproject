from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel, Field

class CpuMetrics(BaseModel):
    overall_percent: float = Field(..., description="Overall CPU usage percentage")
    per_cpu_percent: List[float] = Field(default_factory=list, description="Usage percentage per logical CPU core")
    logical_cores: int = Field(..., description="Count of logical cores")
    physical_cores: Optional[int] = Field(None, description="Count of physical cores")
    frequency_current_mhz: Optional[float] = Field(None, description="Current CPU frequency in MHz")
    frequency_min_mhz: Optional[float] = Field(None, description="Minimum CPU frequency in MHz")
    frequency_max_mhz: Optional[float] = Field(None, description="Maximum CPU frequency in MHz")

class MemoryMetrics(BaseModel):
    total_bytes: int = Field(..., description="Total physical RAM in bytes")
    used_bytes: int = Field(..., description="Used physical RAM in bytes")
    available_bytes: int = Field(..., description="Available physical RAM in bytes")
    free_bytes: int = Field(..., description="Free physical RAM in bytes")
    percent: float = Field(..., description="RAM utilization percentage")
    swap_total_bytes: int = Field(0, description="Total swap / pagefile in bytes")
    swap_used_bytes: int = Field(0, description="Used swap in bytes")
    swap_percent: float = Field(0.0, description="Swap utilization percentage")

class DiskPartitionMetrics(BaseModel):
    device: str = Field(..., description="Device identifier or drive letter, e.g. 'C:\\'")
    mountpoint: str = Field(..., description="Drive mount point path")
    fstype: str = Field(..., description="File system type, e.g. 'NTFS'")
    total_bytes: Optional[int] = Field(None, description="Total drive capacity in bytes")
    used_bytes: Optional[int] = Field(None, description="Used space in bytes")
    free_bytes: Optional[int] = Field(None, description="Free space in bytes")
    percent: Optional[float] = Field(None, description="Percentage used")
    accessible: bool = Field(True, description="Whether drive was accessible for measurement")
    error: Optional[str] = Field(None, description="Drive access error if any")

class BatteryMetrics(BaseModel):
    has_battery: bool = Field(..., description="Whether a laptop battery is present")
    percent: Optional[float] = Field(None, description="Battery percentage (0-100)")
    power_plugged: Optional[bool] = Field(None, description="Whether AC power is plugged in")
    secs_left: Optional[int] = Field(None, description="Estimated battery seconds remaining")
    status_text: Optional[str] = Field(None, description="Human readable battery status")

class SystemMetricsData(BaseModel):
    cpu: CpuMetrics = Field(..., description="Real-time CPU metrics")
    memory: MemoryMetrics = Field(..., description="Real-time RAM metrics")
    disks: List[DiskPartitionMetrics] = Field(default_factory=list, description="Local disk partitions")
    battery: BatteryMetrics = Field(..., description="Laptop battery / power status")
    uptime_seconds: float = Field(..., description="System uptime in seconds")
    uptime_formatted: str = Field(..., description="Human-readable uptime (e.g. 2d 4h 12m)")
    boot_time_utc: datetime = Field(..., description="System boot timestamp in UTC")
    hostname: str = Field(..., description="Local computer hostname")
    os_name: str = Field(..., description="OS product name")
    os_version: str = Field(..., description="OS release version")
    architecture: str = Field(..., description="Architecture e.g. x86_64")
