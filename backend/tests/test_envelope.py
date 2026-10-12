from backend.app.models.envelope import ResponseEnvelope, DataStatus

def test_envelope_success():
    payload = {"key": "value"}
    env = ResponseEnvelope.success(data=payload, source="test_source")
    assert env.status == DataStatus.AVAILABLE
    assert env.data == payload
    assert env.source == "test_source"
    assert env.error is None
    assert env.last_updated is not None

def test_envelope_unavailable():
    env = ResponseEnvelope.unavailable(source="test_source", reason="Device missing")
    assert env.status == DataStatus.UNAVAILABLE
    assert env.data is None
    assert env.error == "Device missing"

def test_envelope_permission_denied():
    env = ResponseEnvelope.permission_denied(source="test_source", reason="UAC required")
    assert env.status == DataStatus.PERMISSION_DENIED
    assert env.error == "UAC required"

def test_envelope_error():
    env = ResponseEnvelope.error_response(source="test_source", error_message="Command failed")
    assert env.status == DataStatus.ERROR
    assert env.error == "Command failed"
