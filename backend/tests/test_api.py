from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_api_health():
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "online"
    assert "version" in data
    assert "is_elevated_admin" in data

def test_api_overview():
    res = client.get("/api/overview")
    assert res.status_code == 200
    json_data = res.json()
    assert "status" in json_data
    assert "data" in json_data
    assert "source" in json_data
    assert "last_updated" in json_data

def test_api_system():
    res = client.get("/api/system")
    assert res.status_code == 200
    json_data = res.json()
    assert json_data["status"] == "available"
    assert "cpu" in json_data["data"]
    assert "memory" in json_data["data"]
    assert "disks" in json_data["data"]

def test_api_network():
    res = client.get("/api/network")
    assert res.status_code == 200
    json_data = res.json()
    assert json_data["status"] in ("available", "error")
    if json_data["status"] == "available":
        assert "adapters" in json_data["data"]
        assert "internet_reachability" in json_data["data"]

def test_api_processes():
    res = client.get("/api/processes?limit=10&sort_by=memory_percent&order=desc")
    assert res.status_code == 200
    json_data = res.json()
    assert json_data["status"] == "available"
    assert "processes" in json_data["data"]
    assert len(json_data["data"]["processes"]) <= 10

def test_api_security():
    res = client.get("/api/security")
    assert res.status_code == 200
    json_data = res.json()
    assert json_data["status"] in ("available", "error", "permission_denied")
    if json_data["status"] == "available":
        assert "defender" in json_data["data"]
        assert "firewall_profiles" in json_data["data"]
        assert "assessment" in json_data["data"]
