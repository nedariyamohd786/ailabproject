from backend.app.collectors.network_collector import collect_network_info, _parse_netsh_wifi
from backend.app.collectors.helpers import check_internet_reachability
from backend.app.models.envelope import DataStatus

def test_collect_network_info():
    res = collect_network_info()
    assert res.status in (DataStatus.AVAILABLE, DataStatus.ERROR, DataStatus.UNAVAILABLE)
    if res.status == DataStatus.AVAILABLE:
        assert res.data is not None
        # Must have at least 1 adapter detected on laptop
        assert len(res.data.adapters) >= 1
        # Check active adapter or MAC
        if res.data.active_adapter_name:
            assert res.data.active_mac_address is not None
        # Internet reachability check must be completed
        assert res.data.internet_reachability is not None
        assert isinstance(res.data.internet_reachability.is_reachable, bool)

def test_reachability_probe():
    probe = check_internet_reachability(timeout=2.0)
    assert probe is not None
    assert isinstance(probe.is_reachable, bool)
    assert probe.target_probed is not None
    assert probe.probe_timestamp is not None

def test_wifi_parser_fallback():
    empty_result = _parse_netsh_wifi()
    assert empty_result is not None
    assert isinstance(empty_result.is_connected, bool)
