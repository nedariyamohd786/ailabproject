from backend.app.collectors.process_collector import collect_processes
from backend.app.models.envelope import DataStatus

def test_collect_processes_basic():
    res = collect_processes(limit=20)
    assert res.status == DataStatus.AVAILABLE
    assert res.data is not None
    assert res.data.total_count > 0
    assert len(res.data.processes) <= 20
    assert res.data.returned_count == len(res.data.processes)

def test_collect_processes_sorting():
    res_mem = collect_processes(sort_by="memory_percent", order="desc", limit=10)
    assert res_mem.data is not None
    procs = res_mem.data.processes
    if len(procs) >= 2:
        assert procs[0].memory_percent >= procs[-1].memory_percent

def test_collect_processes_search():
    # Search for common Windows processes
    res_search = collect_processes(search="exe", limit=50)
    assert res_search.data is not None
    for p in res_search.data.processes:
        assert "exe" in p.name.lower() or (p.username and "exe" in p.username.lower())
