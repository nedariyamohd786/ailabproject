from backend.app.collectors.system_collector import collect_system_metrics
from backend.app.models.envelope import DataStatus

def test_collect_system_metrics():
    res = collect_system_metrics()
    assert res.status in (DataStatus.AVAILABLE, DataStatus.ERROR)
    assert res.source == "psutil+platform"
    assert res.data is not None

    data = res.data
    # CPU
    assert 0.0 <= data.cpu.overall_percent <= 100.0
    assert data.cpu.logical_cores >= 1
    assert len(data.cpu.per_cpu_percent) == data.cpu.logical_cores

    # Memory
    assert 0.0 <= data.memory.percent <= 100.0
    assert data.memory.total_bytes > 0
    assert data.memory.used_bytes > 0
    assert data.memory.available_bytes > 0

    # Disks
    assert len(data.disks) >= 1
    primary_c = next((d for d in data.disks if "c:" in d.device.lower()), None)
    assert primary_c is not None
    assert primary_c.total_bytes is not None and primary_c.total_bytes > 0

    # Uptime & Hostname
    assert data.uptime_seconds >= 0
    assert len(data.hostname) > 0
    assert "windows" in data.os_name.lower()
