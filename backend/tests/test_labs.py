import pytest
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_get_labs_summary():
    response = client.get("/api/labs")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"
    assert data["architect_title"] == "IANT AI Network Monitor Dashboard"
    assert data["total_labs"] == 4
    assert data["total_workstations"] == 34
    assert len(data["labs"]) == 4

    # Verify Lab 1 has 11 PCs
    lab1 = next(l for l in data["labs"] if l["id"] == "lab-1")
    assert lab1["pc_count"] == 11
    assert lab1["switch_ports"] == 24
    assert "Netgear" in lab1["switch_model"]

    # Verify Lab 2 has 7 PCs and 8-Port TP-Link Switch
    lab2 = next(l for l in data["labs"] if l["id"] == "lab-2")
    assert lab2["pc_count"] == 7
    assert lab2["switch_ports"] == 8
    assert "TP-Link" in lab2["switch_model"] or "TP-Link" in lab2["switch_name"]

    # Verify Lab 3 is offline with 8 PCs
    lab3 = next(l for l in data["labs"] if l["id"] == "lab-3")
    assert lab3["pc_count"] == 8
    assert lab3["is_offline"] is True

    # Verify Lab 4 has 8 PCs and 12-Port TP-Link Switch
    lab4 = next(l for l in data["labs"] if l["id"] == "lab-4")
    assert lab4["pc_count"] == 8
    assert lab4["switch_ports"] == 12
    assert "TP-Link" in lab4["switch_model"] or "TP-Link" in lab4["switch_name"]

def test_get_lab_detail():
    response = client.get("/api/labs/lab-1")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"
    assert data["lab"]["id"] == "lab-1"
    assert len(data["lab"]["devices"]) == 11

def test_get_devices_filter():
    response = client.get("/api/devices?lab_id=lab-2")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 7
    for d in data["devices"]:
        assert d["lab_id"] == "lab-2"

def test_get_topology():
    response = client.get("/api/topology")
    assert response.status_code == 200
    data = response.json()
    assert data["gateway"]["ip"] == "192.168.1.1"
    assert len(data["branches"]) == 4

def test_set_online_all():
    response = client.post("/api/devices/set-online-all")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"
    # Re-sync database to restore truthful offline/online status
    from backend.app.db import init_db
    init_db()

def test_manual_entry_offline():
    response = client.post("/api/devices/manual", json={
        "lab_id": "lab-3",
        "name": "IANT-LAB3-TEST-PC",
        "ip": "192.168.30.250",
        "mac": "70-85-C2-99-99-99",
        "switch_port": 12,
        "processor": "Intel Core i5-9400",
        "ram": "16 GB DDR4",
        "storage": "512 GB SSD",
        "os": "Windows 10 Pro",
        "security": "Windows Defender",
        "notes": "Test Automated Addition"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"

    # Cleanup test device to maintain exactly 35 workstations
    from backend.app.db import get_db_connection
    conn = get_db_connection()
    conn.execute("DELETE FROM devices WHERE id = 'lab-3-pc12'")
    conn.commit()
    conn.close()
