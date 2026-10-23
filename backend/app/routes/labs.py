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
        "architect_title": "IANT AI Network Monitor Dashboard",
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

    zte_row = conn.execute("SELECT * FROM infrastructure_devices WHERE id = 'router-zte'").fetchone()
    if zte_row:
        core_router = {
            "id": zte_row["id"],
            "name": zte_row["name"],
            "type": "router",
            "ip": zte_row["ip"],
            "mac": zte_row["mac"],
            "model": zte_row["model"],
            "status": "online" if zte_row["is_online"] == 1 else "offline"
        }
    else:
        core_router = {
            "id": "router-zte",
            "name": "ZTE F670L Gateway Router",
            "type": "router",
            "ip": "192.168.1.1",
            "mac": "5C-A4-F4-0B-CC-9A",
            "model": "ZXHN F670L Gigabit Optical",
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
        "architect_title": "IANT AI Network Monitor Dashboard",
        "gateway": core_router,
        "branches": switches
    }

class DeviceNetworkUpdate(BaseModel):
    ip: str
    mac: str

class BatchNetworkUpdate(BaseModel):
    updates: List[Dict[str, str]] # [{"id": "...", "ip": "...", "mac": "..."}]

@router.get("/audit")
def get_network_audit():
    """
    Returns complete Phase 3 Unified Network Audit & Hardware Inventory.
    Aggregates all 37 Workstations and 7 Core Infrastructure devices with:
    - Summary KPI counts: total devices, routers, switches, PCs, wired, wireless, online, offline.
    - Discovered live ARP hosts directly from router for real IP/MAC verification.
    """
    conn = get_db_connection()

    # Fetch labs for lab name map
    labs = conn.execute("SELECT * FROM labs").fetchall()
    lab_map = {l["id"]: dict(l) for l in labs}

    # Fetch all 37 PCs
    dev_rows = conn.execute("SELECT * FROM devices ORDER BY lab_id ASC, switch_port ASC").fetchall()
    pcs = [dict(r) for r in dev_rows]

    # Fetch all Infrastructure devices
    infra_rows = conn.execute("SELECT * FROM infrastructure_devices").fetchall()
    infra = [dict(r) for r in infra_rows]

    conn.close()

    all_nodes = []

    # 1. Add Infrastructure devices (Routers, Switches, Printer, NVR)
    for inf in infra:
        cat = inf["category"]
        cat_label = (
            "Gateway Optical Router" if cat == "router" and "zte" in inf["id"]
            else "Wireless Range Extender" if cat == "router"
            else "24-Port Managed Switch" if cat == "switch"
            else "Network Laser Printer" if cat == "printer"
            else "CCTV Video Surveillance NVR" if cat == "nvr"
            else "Network Appliance"
        )
        all_nodes.append({
            "id": inf["id"],
            "name": inf["name"],
            "category": cat,
            "category_label": cat_label,
            "brand": inf["brand"],
            "model": inf["model"],
            "lab_id": "core",
            "location": inf["location"],
            "connection_type": inf["connection_type"],
            "ip": inf["ip"],
            "mac": inf["mac"],
            "is_online": int(inf["is_online"]),
            "status": "online" if inf["is_online"] == 1 else "offline",
            "last_seen": inf["last_seen"],
            "switch_port": 0,
            "switch_name": "Backbone Gateway",
            "processor": f"{inf['brand']} {inf['model']}",
            "ram": "Embedded Firmware",
            "storage": inf["specs"],
            "os": "RouterOS / Embedded Linux",
            "security": "Hardware Whitelist & SPI",
            "notes": inf["notes"],
            "is_infrastructure": True
        })

    # 2. Add 37 PC Workstations
    for pc in pcs:
        lab_info = lab_map.get(pc["lab_id"], {})
        is_airgap = pc["lab_id"] == "lab-3"
        conn_type = pc.get("connection_type") or ("airgap" if is_airgap else "wired")

        all_nodes.append({
            "id": pc["id"],
            "name": pc["name"],
            "category": "pc",
            "category_label": "Workstation PC",
            "brand": pc["name"].split("(")[-1].replace(")", "").strip() if "(" in pc["name"] else "IANT PC",
            "model": pc["processor"],
            "lab_id": pc["lab_id"],
            "location": lab_info.get("name", pc["lab_id"]),
            "connection_type": conn_type,
            "ip": pc["ip"],
            "mac": pc["mac"],
            "is_online": int(pc["is_online"]),
            "status": "online" if pc["is_online"] == 1 else "offline",
            "last_seen": pc["last_seen"],
            "switch_port": pc["switch_port"],
            "switch_name": lab_info.get("switch_name", "None"),
            "processor": pc["processor"],
            "ram": pc["ram"],
            "storage": pc["storage"],
            "os": pc["os"],
            "security": pc["security"],
            "notes": pc["notes"],
            "company": pc.get("company") or (pc["name"].split("(")[-1].replace(")", "").strip() if "(" in pc["name"] else "IANT"),
            "hdd": pc.get("hdd") or "None",
            "ssd": pc.get("ssd") or "None",
            "mouse": pc.get("mouse") or "None",
            "monitor": pc.get("monitor") or "None",
            "keyboard": pc.get("keyboard") or "None",
            "report_status": pc.get("status") or "On",
            "sys_no": pc["switch_port"],
            "is_infrastructure": False
        })

    # Summary Statistics
    total_devices = len(all_nodes)
    total_routers = sum(1 for n in all_nodes if n["category"] == "router")
    total_switches = sum(1 for n in all_nodes if n["category"] == "switch")
    total_pcs = sum(1 for n in all_nodes if n["category"] == "pc")
    total_wired = sum(1 for n in all_nodes if n["connection_type"] in ["wired", "both"])
    total_wireless = sum(1 for n in all_nodes if n["connection_type"] in ["wireless", "both"])
    total_online = sum(1 for n in all_nodes if n["is_online"] == 1)
    total_offline = sum(1 for n in all_nodes if n["is_online"] == 0)

    # Discovered router hosts via ARP cache
    from backend.app.collectors.subnet_scanner import get_arp_cache
    arp_cache = get_arp_cache()
    discovered_hosts = [
        {
            "ip": ip,
            "mac": mac,
            "type": "Router Gateway" if ip.endswith(".1") else "Active Host"
        }
        for ip, mac in arp_cache.items()
    ]

    return {
        "status": "success",
        "title": "IANT Palanpur Network Audit & Hardware Inventory",
        "audit_meta": {
            "audited_by": "Pruthvi Sir",
            "month": "October 2026",
            "owner_signature": "Rahul Sir",
            "institution": "IANT Computer Education Palanpur - Student ERP",
            "report_title": "LAB HARDWARE & SYSTEMS AUDIT REPORT (ALL LABS)"
        },
        "summary": {
            "total_devices": total_devices,
            "total_routers": total_routers,
            "total_switches": total_switches,
            "total_pcs": total_pcs,
            "total_wired": total_wired,
            "total_wireless": total_wireless,
            "total_online": total_online,
            "total_offline": total_offline,
        },
        "discovered_router_hosts": discovered_hosts,
        "devices": all_nodes,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

@router.put("/devices/{device_id}/network")
def update_device_network(device_id: str, body: DeviceNetworkUpdate):
    """
    Updates the IP and MAC address for any workstation or infrastructure device.
    Allows students/teachers to bind the simulator to real static DHCP reservations.
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    now_iso = datetime.now(timezone.utc).isoformat()

    # Check if PC
    pc = cursor.execute("SELECT id FROM devices WHERE id = ?", (device_id,)).fetchone()
    if pc:
        cursor.execute(
            "UPDATE devices SET ip = ?, mac = ?, last_seen = ? WHERE id = ?",
            (body.ip.strip(), body.mac.strip(), now_iso, device_id)
        )
        conn.commit()
        conn.close()
        return {"status": "success", "message": f"Updated PC {device_id} network parameters.", "ip": body.ip, "mac": body.mac}

    # Check if Infrastructure device
    inf = cursor.execute("SELECT id FROM infrastructure_devices WHERE id = ?", (device_id,)).fetchone()
    if inf:
        cursor.execute(
            "UPDATE infrastructure_devices SET ip = ?, mac = ?, last_seen = ? WHERE id = ?",
            (body.ip.strip(), body.mac.strip(), now_iso, device_id)
        )
        conn.commit()
        conn.close()
        return {"status": "success", "message": f"Updated Infrastructure device {device_id}.", "ip": body.ip, "mac": body.mac}

    conn.close()
    raise HTTPException(status_code=404, detail=f"Device with ID '{device_id}' not found.")

@router.post("/devices/batch-network")
def batch_update_network(body: BatchNetworkUpdate):
    """Batch updates IP and MAC addresses for multiple devices."""
    conn = get_db_connection()
    cursor = conn.cursor()
    now_iso = datetime.now(timezone.utc).isoformat()
    updated_count = 0

    for item in body.updates:
        dev_id = item.get("id")
        ip = item.get("ip")
        mac = item.get("mac")
        if not dev_id or not ip or not mac:
            continue

        cursor.execute(
            "UPDATE devices SET ip = ?, mac = ?, last_seen = ? WHERE id = ?",
            (ip.strip(), mac.strip(), now_iso, dev_id)
        )
        if cursor.rowcount > 0:
            updated_count += 1
        else:
            cursor.execute(
                "UPDATE infrastructure_devices SET ip = ?, mac = ?, last_seen = ? WHERE id = ?",
                (ip.strip(), mac.strip(), now_iso, dev_id)
            )
            if cursor.rowcount > 0:
                updated_count += 1

    conn.commit()
    conn.close()
    return {"status": "success", "updated_count": updated_count}
