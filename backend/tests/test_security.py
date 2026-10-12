from backend.app.collectors.security_collector import collect_security_info, _decode_product_state
from backend.app.models.envelope import DataStatus

def test_collect_security_info():
    res = collect_security_info()
    assert res.status in (DataStatus.AVAILABLE, DataStatus.ERROR, DataStatus.PERMISSION_DENIED)
    if res.status == DataStatus.AVAILABLE:
        assert res.data is not None
        # Assessment must be truthful
        assert res.data.assessment.badge_variant in ("success", "warning", "danger", "neutral")
        assert len(res.data.firewall_profiles) >= 1
        assert res.data.defender is not None
        assert res.data.windows_update is not None

def test_decode_product_state():
    # 397568 = 0x061100 -> Active, Up-to-date
    is_active, is_updated = _decode_product_state(397568)
    assert is_active is True
    assert is_updated is True

    # None state
    is_act_none, is_up_none = _decode_product_state(None)
    assert is_act_none is False
