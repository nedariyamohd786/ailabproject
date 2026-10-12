from fastapi import APIRouter, HTTPException, Query
from typing import Optional, List, Dict, Any
from pydantic import BaseModel
from datetime import datetime, timezone

from backend.app.db import get_db_connection
from backend.app.collectors.subnet_scanner import scan_lab_network

router = APIRouter(prefix="/api", tags=["IANT Network Architecture"])

class ManualDeviceInput(BaseModel):
    lab_id: str
    name: str
    ip: str
    mac: str
    switch_port: int
    processor: str
    ram: str
    storage: str
    os: str
    security: Optional[str] = "Windows Defender (Air-Gapped)"
    notes: Optional[str] = None

@router.get("/labs")
def get_all_labs():
    """Returns summary of all 4 Labs with PC counts, online status, and switch information."""
    conn = get_db_connection()
    labs = conn.execute("SELECT * FROM labs").fetchall()

    result = []
    total_pcs = 0
    total_online = 0
    total_offline = 0

    for l in labs:
        lab_dict = dict(l)
        devices = conn.execute("SELECT * FROM devices WHERE lab_id = ?", (l["id"],)).fetchall()
        dev_list = [dict(d) for d in devices]

        pc_count = len(dev_list)
        online_count = sum(1 for d in dev_list if d["is_online"] == 1)
        offline_count = pc_count - online_count

        total_pcs += pc_count
        total_online += online_count
        total_offline += offline_count

        lab_dict["pc_count"] = pc_count
        lab_dict["online_count"] = online_count
        lab_dict["offline_count"] = offline_count
        lab_dict["is_offline"] = bool(lab_dict["is_offline"])
        lab_dict["devices"] = dev_list

        result.append(lab_dict)

    conn.close()

    return {
        "status": "success",
        "architect_title": "IANT Network Architect",
        "infrastructure_name": "IANT Multi-Lab Enterprise Infrastructure",
        "total_labs": len(result),
        "total_workstations": total_pcs,
        "total_online": total_online,
        "total_offline": total_offline,
        "labs": result
    }

@router.get("/labs/{lab_id}")
def get_lab_detail(lab_id: str):
    """Returns detailed information for a specific lab including its Netgear switch and all PCs."""
    conn = get_db_connection()
    lab = conn.execute("SELECT * FROM labs WHERE id = ?", (lab_id,)).fetchone()
    if not lab:
        conn.close()
        raise HTTPException(status_code=404, detail=f"Lab with ID '{lab_id}' not found.")

    lab_dict = dict(lab)
    lab_dict["is_offline"] = bool(lab_dict["is_offline"])

    devices = conn.execute("SELECT * FROM devices WHERE lab_id = ? ORDER BY switch_port ASC", (lab_id,)).fetchall()
    dev_list = [dict(d) for d in devices]

    lab_dict["devices"] = dev_list
    lab_dict["pc_count"] = len(dev_list)
    lab_dict["online_count"] = sum(1 for d in dev_list if d["is_online"] == 1)
    lab_dict["offline_count"] = lab_dict["pc_count"] - lab_dict["online_count"]

    conn.close()
    return {"status": "success", "lab": lab_dict}

@router.get("/devices")
def get_all_devices(
    lab_id: Optional[str] = Query(None, description="Filter by lab e.g. lab-1"),
    status: Optional[str] = Query(None, description="Filter by status: online or offline"),
    search: Optional[str] = Query(None, description="Search by name, IP, or MAC")
):
    """Returns all workstations across the 4 labs with filtering options."""
    conn = get_db_connection()
    query = "SELECT * FROM devices WHERE 1=1"
    params = []

    if lab_id:
        query += " AND lab_id = ?"
        params.append(lab_id)
    if status == "online":
        query += " AND is_online = 1"
    elif status == "offline":
        query += " AND is_online = 0"
    if search:
        query += " AND (name LIKE ? OR ip LIKE ? OR mac LIKE ? OR processor LIKE ?)"
        s = f"%{search}%"
        params.extend([s, s, s, s])

    query += " ORDER BY lab_id ASC, switch_port ASC"
    rows = conn.execute(query, params).fetchall()
    devices = [dict(r) for r in rows]
    conn.close()

    return {
        "status": "success",
        "total": len(devices),
        "devices": devices
    }

@router.get("/devices/{device_id}")
def get_device_detail(device_id: str):
    """Returns detailed hardware profile for a specific workstation."""
    conn = get_db_connection()
    dev = conn.execute("SELECT * FROM devices WHERE id = ?", (device_id,)).fetchone()
    if not dev:
        conn.close()
        raise HTTPException(status_code=404, detail="Device not found.")

    dev_dict = dict(dev)
    lab = conn.execute("SELECT name, switch_name, switch_model, switch_speed FROM labs WHERE id = ?", (dev_dict["lab_id"],)).fetchone()
    if lab:
        dev_dict["lab_name"] = lab["name"]
        dev_dict["switch_name"] = lab["switch_name"]
        dev_dict["switch_model"] = lab["switch_model"]
        dev_dict["switch_speed"] = lab["switch_speed"]

    conn.close()
    return {"status": "success", "device": dev_dict}

@router.post("/scan")
def trigger_network_scan():
    """Triggers an active subnet discovery and ping sweep across the infrastructure."""
    scan_result = scan_lab_network()
    return {"status": "success", "scan": scan_result}

@router.post("/devices/set-online-all")
def set_all_devices_online():
    """Sets all lab devices to Online status for lab setup and demonstration."""
    conn = get_db_connection()
    now_iso = datetime.now(timezone.utc).isoformat()
    # Set Lab 1, 2, 4 online (keep Lab 3 offline unless user asks)
    conn.execute("UPDATE devices SET is_online = 1, last_seen = ? WHERE lab_id != 'lab-3'", (now_iso,))
    conn.commit()
    conn.close()
    return {"status": "success", "message": "All network-connected lab devices (Labs 1, 2, 4) marked Online."}

@router.post("/devices/manual")
def add_or_update_manual_device(input_data: ManualDeviceInput):
    """Adds or updates a device in Lab 3 (Offline / Air-Gapped) or any lab."""
    conn = get_db_connection()
    cursor = conn.cursor()
    dev_id = f"{input_data.lab_id}-pc{input_data.switch_port:02d}"
    now_iso = datetime.now(timezone.utc).isoformat()

    cursor.execute("""
    INSERT INTO devices (id, lab_id, name, ip, mac, switch_port, processor, ram, storage, os, security, is_online, is_host_machine, last_seen, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        ip = excluded.ip,
        mac = excluded.mac,
        switch_port = excluded.switch_port,
        processor = excluded.processor,
        ram = excluded.ram,
        storage = excluded.storage,
        os = excluded.os,
        security = excluded.security,
        notes = excluded.notes,
        last_seen = excluded.last_seen
    """, (
        dev_id,
        input_data.lab_id,
        input_data.name,
        input_data.ip,
        input_data.mac,
        input_data.switch_port,
        input_data.processor,
        input_data.ram,
        input_data.storage,
        input_data.os,
        input_data.security,
        now_iso,
        input_data.notes
    ))
    conn.commit()
    conn.close()

    return {"status": "success", "device_id": dev_id, "message": "Device record updated successfully."}

@router.get("/topology")
def get_full_topology():
    """
    Returns complete hierarchical network topology data structure:
    Core Gateway Router -> 4 Lab Netgear Switches -> 37 Connected PCs.
    """
    conn = get_db_connection()
    labs = conn.execute("SELECT * FROM labs").fetchall()

    core_router = {
        "id": "core-gateway",
        "name": "IANT Core Gateway Router",
        "type": "router",
        "ip": "10.123.122.175",
        "mac": "52-AA-54-69-B6-B6",
        "model": "Cisco / Enterprise Gateway",
        "status": "online"
    }

    switches = []
    for l in labs:
        devices = conn.execute("SELECT * FROM devices WHERE lab_id = ? ORDER BY switch_port ASC", (l["id"],)).fetchall()
        dev_list = [dict(d) for d in devices]

        switches.append({
            "lab_id": l["id"],
            "lab_name": l["name"],
            "is_offline_lab": bool(l["is_offline"]),
            "switch": {
                "id": f"{l['id']}-switch",
                "name": l["switch_name"],
                "model": l["switch_model"],
                "total_ports": l["switch_ports"],
                "active_ports": len(dev_list),
                "speed": l["switch_speed"],
                "ip": l["switch_ip"],
                "mac": l["switch_mac"],
                "subnet": l["subnet"],
                "status": "offline" if bool(l["is_offline"]) else "online"
            },
            "connected_pcs": dev_list
        })

    conn.close()

    return {
        "status": "success",
        "architect_title": "IANT Network Architect",
        "gateway": core_router,
        "branches": switches
    }
