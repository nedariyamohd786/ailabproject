import sqlite3
import os
from datetime import datetime, timezone

DB_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
DB_PATH = os.path.join(DB_DIR, "iant_labs.db")

def get_db_connection() -> sqlite3.Connection:
    os.makedirs(DB_DIR, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def format_storage(hdd: str, ssd: str) -> str:
    if hdd != "None" and ssd != "None":
        return f"SSD: {ssd} + HDD: {hdd}"
    elif ssd != "None":
        return f"SSD: {ssd} (HDD: None)"
    elif hdd != "None":
        return f"HDD: {hdd} (SSD: None)"
    return "None"

LAB1_MANUAL_NETWORK = {
    1:  {"ip": "192.168.1.60", "mac": "44-37-E6-AA-BA-B0", "is_online": 1},
    2:  {"ip": "192.168.1.61", "mac": "Offline / Unreachable", "is_online": 0},
    3:  {"ip": "192.168.1.62", "mac": "Offline / Unreachable", "is_online": 0},
    4:  {"ip": "192.168.1.63", "mac": "00-F7-01-2F-44-A8", "is_online": 1},
    5:  {"ip": "192.168.1.64", "mac": "Offline / Unreachable", "is_online": 0},
    6:  {"ip": "192.168.1.65", "mac": "08-2E-5F-25-73-44", "is_online": 1},
    7:  {"ip": "192.168.1.66", "mac": "A0-48-1C-9D-9B-DB", "is_online": 1},
    8:  {"ip": "192.168.1.67", "mac": "00-F7-9C-5A-8F-FE", "is_online": 1},
    9:  {"ip": "192.168.1.68", "mac": "64-51-06-5D-DF-FD", "is_online": 1},
    10: {"ip": "192.168.1.69", "mac": "44-37-E6-AB-47-70", "is_online": 1},
    11: {"ip": "192.168.1.70", "mac": "44-37-E6-AB-47-6F", "is_online": 1},
}

LAB2_MANUAL_NETWORK = {
    1: {"ip": "192.168.1.71", "mac": "00-F7-9C-5A-90-03", "is_online": 1},
    2: {"ip": "192.168.1.72", "mac": "Offline / Unreachable", "is_online": 0},
    3: {"ip": "192.168.1.73", "mac": "00-F7-9C-5A-90-04", "is_online": 1},
    4: {"ip": "192.168.1.74", "mac": "Offline / Unreachable", "is_online": 0},
    5: {"ip": "192.168.1.75", "mac": "40-8D-5C-D6-CF-F0", "is_online": 1},
    6: {"ip": "192.168.1.76", "mac": "2C-FD-A1-44-10-10", "is_online": 0},
    7: {"ip": "192.168.1.77", "mac": "2C-FD-A1-44-10-11", "is_online": 0},
}

LAB4_MANUAL_NETWORK = {
    1: {"ip": "192.168.1.81", "mac": "00-EE-E9-F6-FB-BE", "is_online": 1, "is_host": 1},
    2: {"ip": "192.168.1.82", "mac": "Offline / Unreachable", "is_online": 0},
    3: {"ip": "192.168.1.83", "mac": "Offline / Unreachable", "is_online": 0},
    5: {"ip": "192.168.1.85", "mac": "Offline / Unreachable", "is_online": 0},
    6: {"ip": "192.168.1.86", "mac": "Offline / Unreachable", "is_online": 0},
    7: {"ip": "192.168.1.87", "mac": "Offline / Unreachable", "is_online": 0},
    8: {"ip": "192.168.1.88", "mac": "Offline / Unreachable", "is_online": 0},
    9: {"ip": "192.168.1.89", "mac": "Offline / Unreachable", "is_online": 0},
}

def init_db(force_reseed: bool = False):
    """Initializes tables and seeds the 4 Labs and 37 PCs from the IANT Palanpur Audit Report."""
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS labs (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        is_offline INTEGER DEFAULT 0,
        switch_name TEXT NOT NULL,
        switch_model TEXT NOT NULL,
        switch_ports INTEGER NOT NULL,
        switch_speed TEXT NOT NULL,
        switch_ip TEXT,
        switch_mac TEXT,
        subnet TEXT
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS devices (
        id TEXT PRIMARY KEY,
        lab_id TEXT NOT NULL,
        name TEXT NOT NULL,
        ip TEXT NOT NULL,
        mac TEXT NOT NULL,
        switch_port INTEGER NOT NULL,
        processor TEXT NOT NULL,
        ram TEXT NOT NULL,
        storage TEXT NOT NULL,
        os TEXT NOT NULL,
        security TEXT NOT NULL,
        is_online INTEGER DEFAULT 0,
        is_host_machine INTEGER DEFAULT 0,
        last_seen TEXT,
        notes TEXT,
        connection_type TEXT DEFAULT 'wired',
        company TEXT,
        hdd TEXT,
        ssd TEXT,
        mouse TEXT,
        monitor TEXT,
        keyboard TEXT,
        status TEXT DEFAULT 'On',
        FOREIGN KEY (lab_id) REFERENCES labs (id)
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS infrastructure_devices (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        brand TEXT NOT NULL,
        model TEXT NOT NULL,
        location TEXT NOT NULL,
        connection_type TEXT NOT NULL,
        ip TEXT NOT NULL,
        mac TEXT NOT NULL,
        is_online INTEGER DEFAULT 1,
        last_seen TEXT,
        specs TEXT,
        notes TEXT
    )
    """)

    if force_reseed:
        cursor.execute("DELETE FROM devices")
        cursor.execute("DELETE FROM labs")
        conn.commit()

    cursor.execute("SELECT COUNT(*) FROM labs")
    lab_count = cursor.fetchone()[0]

    if lab_count == 0:
        labs_data = [
            (
                "lab-1",
                "Lab 1 (Software): 11 Systems",
                "Software training lab connected to ISP Cable (GTPL-80Mbps Plan).",
                0,
                "Lab 1 Switch (24-Port)",
                "Netgear ProSAFE JFS524 / 24-Port 100Mbps",
                24,
                "100 Mbps",
                "Unmanaged (Layer 2)",
                "—",
                "192.168.1.0/24"
            ),
            (
                "lab-2",
                "Lab 2 (Basic Lab): 7 Systems",
                "Basic computing lab with TP-Link 8-Port Switch (Ports 1-7 connected to 7 PCs, Port 8 Uplink from Lab 1 Switch).",
                0,
                "Lab 2 Switch (TP-Link 8-Port)",
                "TP-Link TL-SF1008D / 8-Port 100Mbps",
                8,
                "100 Mbps",
                "Unmanaged (Layer 2)",
                "—",
                "192.168.1.0/24"
            ),
            (
                "lab-3",
                "Lab 3 Hall: 8 Systems (Offline)",
                "Standalone offline lab with 8 PCs and no switch. No Internet — Will Be In Future.",
                1, # OFFLINE LAB
                "No Switch Installed",
                "None (No Switch Installed)",
                0,
                "Offline",
                "None",
                "None",
                "No Internet — Will Be In Future"
            ),
            (
                "lab-4",
                "Lab 4 Hall: 8 Systems",
                "Hall lab with 8 PCs and TP-Link 12-Port switch connected via direct cable from Router.",
                0,
                "Lab 4 Switch (TP-Link 12-Port)",
                "TP-Link TL-SF1016D / 12-Port 100Mbps",
                12,
                "100 Mbps",
                "Unmanaged (Layer 2)",
                "—",
                "192.168.1.0/24"
            )
        ]
        cursor.executemany("""
        INSERT INTO labs (id, name, description, is_offline, switch_name, switch_model, switch_ports, switch_speed, switch_ip, switch_mac, subnet)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, labs_data)
        conn.commit()

    cursor.execute("SELECT COUNT(*) FROM devices")
    device_count = cursor.fetchone()[0]

    if device_count == 0:
        now_iso = datetime.now(timezone.utc).isoformat()
        devices_to_insert = []

        # Exact Audit Report Data: (sys_no, company, processor, hdd, ssd, ram, mouse, monitor, keyboard)
        # --- LAB 1 (Software) (11 Systems) ---
        lab1_audit = [
            (1,  "Lenovo",     "Intel i5", "None",  "128GB", "4GB",   "Lapcare", "BenQ",      "Logitech"),
            (2,  "Lenovo",     "Intel i5", "None",  "128GB", "6GB",   "Prodot",  "SecureEye", "Lapcare"),
            (3,  "HP",         "Intel i3", "None",  "128GB", "4GB",   "Lapcare", "HCL",       "Lapcare"),
            (4,  "Consistent", "Intel i3", "None",  "128GB", "4GB",   "Prodot",  "EVM",       "Lapcare"),
            (5,  "HP",         "Intel i3", "500GB", "128GB", "12 GB", "Lapcare", "ViewSonic", "Ant Esports"),
            (6,  "HP",         "Intel i3", "None",  "128GB", "4GB",   "Prodot",  "ViewSonic", "Lapcare"),
            (7,  "HP",         "Intel i3", "None",  "128GB", "4GB",   "Prodot",  "Acer",      "Prodot"),
            (8,  "Consistent", "Intel i3", "None",  "128GB", "8GB",   "Prodot",  "EVM",       "Lenovo"),
            (9,  "HP",         "Intel i3", "None",  "128GB", "4GB",   "Lapcare", "ViewSonic", "Logitech"),
            (10, "Lenovo",     "Intel i5", "None",  "128GB", "8GB",   "Lapcare", "ViewSonic", "Lapcare"),
            (11, "Lenovo",     "Intel i5", "500GB", "128GB", "8GB",   "Prodot",  "ViewSonic", "Lapcare"),
        ]

        # --- LAB 2 (Basic Lab) (7 Systems) ---
        lab2_audit = [
            (1, "Consistent", "Intel i3",   "None",  "128GB", "4GB", "Lapcare", "EVM",       "Lapcare"),
            (2, "HP",         "Intel i3",   "None",  "128GB", "4GB", "Lapcare", "AOC",       "Logitech"),
            (3, "Consistent", "Intel i3",   "None",  "128GB", "4GB", "Lapcare", "EVM",       "Lapcare"),
            (4, "HP",         "Intel i3",   "None",  "128GB", "8GB", "LENOVO",  "ViewSonic", "Prodot"),
            (5, "Intex",      "Intel i3",   "250GB", "128GB", "4GB", "Prodot",  "TECHCOM",   "Prodot"),
            (6, "HP",         "Core 2 Duo", "None",  "128GB", "4GB", "Prodot",  "Necola",    "PCS"),
            (7, "HP",         "Intel i3",   "500GB", "None",  "6GB", "Prodot",  "EVM",       "Techcom"),
        ]

        # --- LAB 3 Hall (8 Systems - OFFLINE, NO SWITCH, NO INTERNET WILL BE IN FUTURE) ---
        lab3_audit = [
            (1, "Lenovo",     "Core 2 Duo", "500GB", "None",  "4GB", "Prodot",   "Philips",   "Techcom"),
            (2, "HP",         "Intel i3",   "500GB", "None",  "4GB", "LogiTech", "Acer",      "Lapcare"),
            (3, "Intex",      "Intel i3",   "None",  "128GB", "4GB", "Lapcare",  "Necola",    "Lapcare"),
            (4, "Consistent", "Intel i3",   "None",  "128GB", "4GB", "Lapcare",  "Krystaaa",  "Hammock"),
            (5, "HP",         "Intel i3",   "500GB", "None",  "4GB", "Lapcare",  "SecureEye", "Hammock"),
            (6, "HP",         "Core 2 Duo", "250GB", "None",  "2GB", "Prodot",   "SecureEye", "Logitech"),
            (7, "HP",         "Intel i3",   "None",  "128GB", "2GB", "RTM",      "ViewSonic", "Prodot"),
            (8, "Intex",      "Intel i3",   "None",  "128GB", "8GB", "NONE",     "ViewSonic", "Logitech"),
        ]

        # --- LAB 4 Hall (8 Systems - Direct Router Cable to Switch) ---
        lab4_audit = [
        (1, "HP",         "Intel i3", "None",  "128GB", "2GB", "Prodot",  "Wipro",     "Lapcare", "Windows 10"),
        (2, "HP",         "Intel i3", "500GB", "None",  "4GB", "Lapcare", "BenQ",      "Lapcare", "Windows 10"),
        (3, "HP",         "Intel i3", "250GB", "None",  "8GB", "Prodot",  "SecureEye", "Prodot",  "Windows 11"),
        (5, "Consistent", "Intel i3", "None",  "128GB", "8GB", "Prodot",  "Intex",     "Lapcare", "Windows 11"),
        (6, "HP",         "Intel i3", "500GB", "None",  "4GB", "Prodot",  "Acer",      "Prodot",  "Windows 10"),
        (7, "Consistent", "Intel i3", "None",  "128GB", "4GB", "NONE",    "ViewSonic", "Lapcare", "Windows 10"),
        (8, "Consistent", "Intel i3", "None",  "128GB", "4GB", "Prodot",  "Intex",     "Logitech", "Windows 10"),
        (9, "Consistent", "Intel i3", "None",  "128GB", "4GB", "NONE",    "SecureEye", "Lapcare", "Windows 10"),
    ]

        all_audit_labs = [
            ("lab-1", "lab1-pc", lab1_audit, 1),
            ("lab-2", "lab2-pc", lab2_audit, 1),
            ("lab-3", "lab3-pc", lab3_audit, 0),
            ("lab-4", "lab4-pc", lab4_audit, 1),
        ]

        for lab_id, prefix, audit_data, default_online in all_audit_labs:
            for item in audit_data:
                sys_no, company, cpu, hdd, ssd, ram, mouse, monitor, keyboard = item[:9]
                os_name = item[9] if len(item) > 9 else "Windows 10"
                pc_num = f"{sys_no:02d}"
                is_host = 0
                online_state = default_online
                if lab_id == "lab-1":
                    net = LAB1_MANUAL_NETWORK.get(sys_no, {"ip": f"192.168.1.{59 + sys_no}", "mac": "Offline / Unreachable", "is_online": 0})
                    ip = net["ip"]
                    mac = net["mac"]
                    online_state = net["is_online"]
                    is_host = net.get("is_host", 0)
                elif lab_id == "lab-2":
                    net = LAB2_MANUAL_NETWORK.get(sys_no, {"ip": f"192.168.1.{70 + sys_no}", "mac": "Offline / Unreachable", "is_online": 0})
                    ip = net["ip"]
                    mac = net["mac"]
                    online_state = net["is_online"]
                    is_host = net.get("is_host", 0)
                elif lab_id == "lab-3":
                    ip = "Offline (No Internet)"
                    mac = f"70-85-C2-91-33-{10 + sys_no:02x}".upper()
                    online_state = 0
                else:
                    net = LAB4_MANUAL_NETWORK.get(sys_no, {"ip": f"192.168.1.{80 + sys_no}", "mac": "Offline / Unreachable", "is_online": 0})
                    ip = net["ip"]
                    mac = net["mac"]
                    online_state = net["is_online"]
                    is_host = net.get("is_host", 0)

                notes = f"Company: {company} | Monitor: {monitor} | Keyboard: {keyboard} | Mouse: {mouse} | HDD: {hdd} | SSD: {ssd}"
                conn_type = "airgap" if lab_id == "lab-3" else "wired"
                sw_port = sys_no
                devices_to_insert.append((
                    f"{prefix}{pc_num}",
                    lab_id,
                    f"PC-{sys_no} ({company})",
                    ip,
                    mac,
                    sw_port,
                    cpu,
                    ram,
                    format_storage(hdd, ssd),
                    os_name,
                    f"KB: {keyboard} • Mouse: {mouse}",
                    online_state,
                    is_host,
                    now_iso,
                    notes,
                    conn_type,
                    company,
                    hdd,
                    ssd,
                    mouse,
                    monitor,
                    keyboard,
                    "On"
                ))

        cursor.executemany("""
        INSERT INTO devices (
            id, lab_id, name, ip, mac, switch_port, processor, ram, storage, os, security,
            is_online, is_host_machine, last_seen, notes, connection_type, company, hdd, ssd, mouse, monitor, keyboard, status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, devices_to_insert)
        conn.commit()

    # Ensure all required hardware columns exist on devices table
    cursor.execute("PRAGMA table_info(devices)")
    cols = [c[1] for c in cursor.fetchall()]
    new_columns = {
        "connection_type": "TEXT DEFAULT 'wired'",
        "company": "TEXT",
        "hdd": "TEXT",
        "ssd": "TEXT",
        "mouse": "TEXT",
        "monitor": "TEXT",
        "keyboard": "TEXT",
        "status": "TEXT DEFAULT 'On'",
    }
    for col_name, col_def in new_columns.items():
        if col_name not in cols:
            cursor.execute(f"ALTER TABLE devices ADD COLUMN {col_name} {col_def}")
            conn.commit()

    # Clean up test artifacts (remove any device not part of the standard 37 PCs)
    cursor.execute("DELETE FROM devices WHERE id = 'lab-3-pc12'")
    conn.commit()

    # Audit Data Definitions for Migration & Sync
    lab1_audit = [
        (1,  "Lenovo",     "Intel i5", "None",  "128GB", "4GB",   "Lapcare", "BenQ",      "Logitech"),
        (2,  "Lenovo",     "Intel i5", "None",  "128GB", "6GB",   "Prodot",  "SecureEye", "Lapcare"),
        (3,  "HP",         "Intel i3", "None",  "128GB", "4GB",   "Lapcare", "HCL",       "Lapcare"),
        (4,  "Consistent", "Intel i3", "None",  "128GB", "4GB",   "Prodot",  "EVM",       "Lapcare"),
        (5,  "HP",         "Intel i3", "500GB", "128GB", "12 GB", "Lapcare", "ViewSonic", "Ant Esports"),
        (6,  "HP",         "Intel i3", "None",  "128GB", "4GB",   "Prodot",  "ViewSonic", "Lapcare"),
        (7,  "HP",         "Intel i3", "None",  "128GB", "4GB",   "Prodot",  "Acer",      "Prodot"),
        (8,  "Consistent", "Intel i3", "None",  "128GB", "8GB",   "Prodot",  "EVM",       "Lenovo"),
        (9,  "HP",         "Intel i3", "None",  "128GB", "4GB",   "Lapcare", "ViewSonic", "Logitech"),
        (10, "Lenovo",     "Intel i5", "None",  "128GB", "8GB",   "Lapcare", "ViewSonic", "Lapcare"),
        (11, "Lenovo",     "Intel i5", "500GB", "128GB", "8GB",   "Prodot",  "ViewSonic", "Lapcare"),
    ]
    lab2_audit = [
        (1, "Consistent", "Intel i3",   "None",  "128GB", "4GB", "Lapcare", "EVM",       "Lapcare"),
        (2, "HP",         "Intel i3",   "None",  "128GB", "4GB", "Lapcare", "AOC",       "Logitech"),
        (3, "Consistent", "Intel i3",   "None",  "128GB", "4GB", "Lapcare", "EVM",       "Lapcare"),
        (4, "HP",         "Intel i3",   "None",  "128GB", "8GB", "LENOVO",  "ViewSonic", "Prodot"),
        (5, "Intex",      "Intel i3",   "250GB", "128GB", "4GB", "Prodot",  "TECHCOM",   "Prodot"),
        (6, "HP",         "Core 2 Duo", "None",  "128GB", "4GB", "Prodot",  "Necola",    "PCS"),
        (7, "HP",         "Intel i3",   "500GB", "None",  "6GB", "Prodot",  "EVM",       "Techcom"),
    ]
    lab3_audit = [
        (1, "Lenovo",     "Core 2 Duo", "500GB", "None",  "4GB", "Prodot",   "Philips",   "Techcom"),
        (2, "HP",         "Intel i3",   "500GB", "None",  "4GB", "LogiTech", "Acer",      "Lapcare"),
        (3, "Intex",      "Intel i3",   "None",  "128GB", "4GB", "Lapcare",  "Necola",    "Lapcare"),
        (4, "Consistent", "Intel i3",   "None",  "128GB", "4GB", "Lapcare",  "Krystaaa",  "Hammock"),
        (5, "HP",         "Intel i3",   "500GB", "None",  "4GB", "Lapcare",  "SecureEye", "Hammock"),
        (6, "HP",         "Core 2 Duo", "250GB", "None",  "2GB", "Prodot",   "SecureEye", "Logitech"),
        (7, "HP",         "Intel i3",   "None",  "128GB", "2GB", "RTM",      "ViewSonic", "Prodot"),
        (8, "Intex",      "Intel i3",   "None",  "128GB", "8GB", "NONE",     "ViewSonic", "Logitech"),
    ]
    lab4_audit = [
        (1, "HP",         "Intel i3", "None",  "128GB", "2GB", "Prodot",  "Wipro",     "Lapcare", "Windows 10"),
        (2, "HP",         "Intel i3", "500GB", "None",  "4GB", "Lapcare", "BenQ",      "Lapcare", "Windows 10"),
        (3, "HP",         "Intel i3", "250GB", "None",  "8GB", "Prodot",  "SecureEye", "Prodot",  "Windows 11"),
        (5, "Consistent", "Intel i3", "None",  "128GB", "8GB", "Prodot",  "Intex",     "Lapcare", "Windows 11"),
        (6, "HP",         "Intel i3", "500GB", "None",  "4GB", "Prodot",  "Acer",      "Prodot",  "Windows 10"),
        (7, "Consistent", "Intel i3", "None",  "128GB", "4GB", "NONE",    "ViewSonic", "Lapcare", "Windows 10"),
        (8, "Consistent", "Intel i3", "None",  "128GB", "4GB", "Prodot",  "Intex",     "Logitech", "Windows 10"),
        (9, "Consistent", "Intel i3", "None",  "128GB", "4GB", "NONE",    "SecureEye", "Lapcare", "Windows 10"),
    ]

    all_audit_labs = [
        ("lab-1", "lab1-pc", lab1_audit, 1),
        ("lab-2", "lab2-pc", lab2_audit, 1),
        ("lab-3", "lab3-pc", lab3_audit, 0),
        ("lab-4", "lab4-pc", lab4_audit, 1),
    ]

    # Synchronize workstations with the official Audit Report (34 Systems)
    valid_ids = []
    now_iso = datetime.now(timezone.utc).isoformat()
    for lab_id, prefix, audit_data, default_online in all_audit_labs:
        for item in audit_data:
            sys_no, company, cpu, hdd, ssd, ram, mouse, monitor, keyboard = item[:9]
            os_name = item[9] if len(item) > 9 else "Windows 10"
            dev_id = f"{prefix}{sys_no:02d}"
            valid_ids.append(dev_id)
            notes = f"Company: {company} | Monitor: {monitor} | Keyboard: {keyboard} | Mouse: {mouse} | HDD: {hdd} | SSD: {ssd}"
            conn_type = "airgap" if lab_id == "lab-3" else "wired"
            sw_port = sys_no

            cursor.execute("SELECT COUNT(*) FROM devices WHERE id = ?", (dev_id,))
            if cursor.fetchone()[0] > 0:
                cursor.execute("""
                UPDATE devices
                SET company = ?, processor = ?, os = ?, hdd = ?, ssd = ?, ram = ?,
                    mouse = ?, monitor = ?, keyboard = ?, status = 'On',
                    storage = ?, security = ?, notes = ?, connection_type = ?,
                    name = ?, switch_port = ?
                WHERE id = ?
                """, (
                    company, cpu, os_name, hdd, ssd, ram,
                    mouse, monitor, keyboard,
                    format_storage(hdd, ssd), f"KB: {keyboard} • Mouse: {mouse}", notes, conn_type,
                    f"PC-{sys_no} ({company})", sw_port,
                    dev_id
                ))
            else:
                if lab_id == "lab-1":
                    net = LAB1_MANUAL_NETWORK.get(sys_no, {"ip": f"192.168.1.{59 + sys_no}", "mac": "Offline / Unreachable", "is_online": 0})
                elif lab_id == "lab-2":
                    net = LAB2_MANUAL_NETWORK.get(sys_no, {"ip": f"192.168.1.{70 + sys_no}", "mac": "Offline / Unreachable", "is_online": 0})
                elif lab_id == "lab-3":
                    net = {"ip": "Offline (No Internet)", "mac": f"70-85-C2-91-33-{10 + sys_no:02x}".upper(), "is_online": 0}
                else:
                    net = LAB4_MANUAL_NETWORK.get(sys_no, {"ip": f"192.168.1.{80 + sys_no}", "mac": "Offline / Unreachable", "is_online": 0})

                cursor.execute("""
                INSERT INTO devices (
                    id, lab_id, name, ip, mac, switch_port, processor, ram, storage, os, security,
                    is_online, is_host_machine, last_seen, notes, connection_type,
                    company, hdd, ssd, mouse, monitor, keyboard, status
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    dev_id, lab_id, f"PC-{sys_no} ({company})", net["ip"], net["mac"], sw_port,
                    cpu, ram, format_storage(hdd, ssd), os_name, f"KB: {keyboard} • Mouse: {mouse}",
                    net["is_online"], net.get("is_host", 0), now_iso, notes, conn_type,
                    company, hdd, ssd, mouse, monitor, keyboard, "On"
                ))

    # Remove any extra device that is not in the valid audit list
    placeholders = ",".join(["?"] * len(valid_ids))
    cursor.execute(f"DELETE FROM devices WHERE id NOT IN ({placeholders})", valid_ids)

    # Sync Lab metadata
    cursor.execute("""
        UPDATE labs 
        SET name = 'Lab 2 (Basic Lab): 7 Systems',
            description = 'Basic computing lab with TP-Link 8-Port Switch (Ports 1-7 connected to 7 PCs, Port 8 Uplink from Lab 1 Switch).',
            switch_name = 'Lab 2 Switch (TP-Link 8-Port)',
            switch_model = 'TP-Link TL-SF1008D / 8-Port 100Mbps',
            switch_ports = 8
        WHERE id = 'lab-2'
    """)
    cursor.execute("""
        UPDATE labs 
        SET name = 'Lab 4 Hall: 8 Systems',
            description = 'Hall lab with 8 PCs and TP-Link 12-Port switch connected via direct cable from Router.',
            switch_name = 'Lab 4 Switch (TP-Link 12-Port)',
            switch_model = 'TP-Link TL-SF1016D / 12-Port 100Mbps',
            switch_ports = 12
        WHERE id = 'lab-4'
    """)

    # Synchronize Lab 1 manual assigned IPs, MACs, and online reachability
    for sys_no, net_info in LAB1_MANUAL_NETWORK.items():
        dev_id = f"lab1-pc{sys_no:02d}"
        cursor.execute("""
            UPDATE devices
            SET ip = ?, mac = ?, is_online = ?, is_host_machine = ?
            WHERE id = ?
        """, (net_info["ip"], net_info["mac"], net_info["is_online"], net_info.get("is_host", 0), dev_id))

    # Synchronize Lab 2 manual assigned IPs, MACs, switch_port, and online reachability
    for sys_no, net_info in LAB2_MANUAL_NETWORK.items():
        dev_id = f"lab2-pc{sys_no:02d}"
        cursor.execute("""
            UPDATE devices
            SET ip = ?, mac = ?, is_online = ?, is_host_machine = ?, switch_port = ?
            WHERE id = ?
        """, (net_info["ip"], net_info["mac"], net_info["is_online"], net_info.get("is_host", 0), sys_no, dev_id))

    # Synchronize Lab 4 manual assigned IPs, MACs, and online reachability
    for sys_no, net_info in LAB4_MANUAL_NETWORK.items():
        dev_id = f"lab4-pc{sys_no:02d}"
        cursor.execute("""
            UPDATE devices
            SET ip = ?, mac = ?, is_online = ?, is_host_machine = ?
            WHERE id = ?
        """, (net_info["ip"], net_info["mac"], net_info["is_online"], net_info.get("is_host", 0), dev_id))
    conn.commit()

    # Seed Infrastructure Devices (ZTE Router, i-Ball Repeater, Netgear Switches, HP Printer, Dahua NVR)
    cursor.execute("SELECT COUNT(*) FROM infrastructure_devices")
    infra_count = cursor.fetchone()[0]
    if infra_count == 0:
        now_iso = datetime.now(timezone.utc).isoformat()
        infra_data = [
            (
                "router-zte",
                "ZTE F670L Gateway Router",
                "router",
                "ZTE",
                "ZXHN F670L Gigabit Optical",
                "Core Server Rack (Gateway)",
                "wired",
                "192.168.1.1",
                "5C-A4-F4-0B-CC-9A",
                1,
                now_iso,
                "Dual-Band Wi-Fi 5 • Gigabit Optical WAN/LAN • Hardware SPI Firewall",
                "Primary Campus Gateway Router connected to GTPL 80Mbps Optical Fiber Plan (Live Verified)."
            ),
            (
                "router-iball",
                "i-Ball Baton Range Extender",
                "router",
                "i-Ball",
                "Baton High-Power Repeater",
                "Classroom Corridor",
                "wireless",
                "192.168.1.199",
                "00-1E-A6-C1-8E-EA",
                1,
                now_iso,
                "Triple External High-Gain Antennas • 300Mbps 2.4GHz • Wi-Fi Booster",
                "Wireless Repeater boosting campus Wi-Fi signal to distant classrooms (Live Verified)."
            ),
            (
                "switch-lab1",
                "Lab 1 Switch (24-Port 100Mbps)",
                "switch",
                "Netgear",
                "ProSAFE JFS524",
                "Lab 1 (Software Lab)",
                "wired",
                "Unmanaged (Layer 2)",
                "—",
                1,
                now_iso,
                "24 FastEthernet 10/100 RJ-45 Ports • Rackmount Metal Case",
                "Unmanaged Layer-2 switch connected to ZTE Gateway via ISP Cable."
            ),
            (
                "switch-lab2",
                "Lab 2 Switch (TP-Link 8-Port 100Mbps)",
                "switch",
                "TP-Link",
                "TL-SF1008D 8-Port Desktop Switch",
                "Lab 2 (Basic Lab)",
                "wired",
                "Unmanaged (Layer 2)",
                "—",
                1,
                now_iso,
                "8 FastEthernet 10/100 RJ-45 Ports • Port 1 Uplink from Lab 1 Switch • Ports 2-8 to 7 Workstations",
                "Unmanaged Layer-2 TP-Link switch uplinked from Lab 1 Switch (Port 1 Uplink, Ports 2-8 to PC 1-7)."
            ),
            (
                "switch-lab4",
                "Lab 4 Switch (TP-Link 12-Port 100Mbps)",
                "switch",
                "TP-Link",
                "TL-SF1016D / 12-Port 100Mbps",
                "Lab 4 (Hall Lab)",
                "wired",
                "Unmanaged (Layer 2)",
                "—",
                1,
                now_iso,
                "12 FastEthernet 10/100 RJ-45 Ports • Direct Cable from ZTE Router • 8 Workstations Connected",
                "Unmanaged Layer-2 TP-Link switch connected via direct cable from ZTE Gateway Router."
            ),
            (
                "printer-hp",
                "HP LaserJet Pro MFP M126nw",
                "printer",
                "HP",
                "LaserJet Pro MFP M126nw",
                "Faculty & Admin Room",
                "both",
                "192.168.1.41",
                "A0-8C-FD-15-E2-19",
                1,
                now_iso,
                "Multi-Function Laser • Print / Scan / Copy • Ethernet RJ45 + 802.11b/g/n Wi-Fi",
                "Network printer accessible via wired LAN and wireless campus Wi-Fi (Live Port 9100/631 Verified)."
            ),
            (
                "nvr-dahua",
                "Dahua 8-Channel 4K NVR System",
                "nvr",
                "Dahua",
                "DHI-NVR4108HS-4KS2",
                "Campus Security Desk",
                "wired",
                "192.168.1.2",
                "B4-4C-3B-58-B3-9E",
                1,
                now_iso,
                "8-Channel PoE IP CCTV • H.265+ 4K Resolution • 8TB Surveillance Storage",
                "Dedicated 24x7 Campus Video Surveillance NVR System (Live Port 37777/554 Verified)."
            )
        ]
        cursor.executemany("""
        INSERT INTO infrastructure_devices (id, name, category, brand, model, location, connection_type, ip, mac, is_online, last_seen, specs, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, infra_data)
        conn.commit()

    # --- Live Network Synchronization & Migration ---
    # Update real hardware IP & MAC parameters for Core Infrastructure
    cursor.execute("""
        UPDATE infrastructure_devices
        SET ip = '192.168.1.1', mac = '5C-A4-F4-0B-CC-9A'
        WHERE id = 'router-zte'
    """)
    cursor.execute("""
        UPDATE infrastructure_devices
        SET ip = '192.168.1.199', mac = '00-1E-A6-C1-8E-EA'
        WHERE id = 'router-iball'
    """)
    cursor.execute("""
        UPDATE infrastructure_devices
        SET ip = '192.168.1.41', mac = 'A0-8C-FD-15-E2-19'
        WHERE id = 'printer-hp'
    """)
    cursor.execute("""
        UPDATE infrastructure_devices
        SET ip = '192.168.1.2', mac = 'B4-4C-3B-58-B3-9E'
        WHERE id = 'nvr-dahua'
    """)
    cursor.execute("""
        UPDATE infrastructure_devices 
        SET name = 'Lab 2 Switch (TP-Link 8-Port 100Mbps)', 
            brand = 'TP-Link', 
            model = 'TL-SF1008D 8-Port Desktop Switch', 
            specs = '8 FastEthernet 10/100 RJ-45 Ports • Port 1 Uplink from Lab 1 Switch • Ports 2-8 to 7 Workstations',
            notes = 'Unmanaged Layer-2 TP-Link switch uplinked from Lab 1 Switch (Port 1 Uplink, Ports 2-8 to PC 1-7).'
        WHERE id = 'switch-lab2'
    """)
    cursor.execute("""
        UPDATE infrastructure_devices 
        SET name = 'Lab 4 Switch (TP-Link 12-Port 100Mbps)', 
            brand = 'TP-Link', 
            model = 'TL-SF1016D / 12-Port 100Mbps', 
            specs = '12 FastEthernet 10/100 RJ-45 Ports • Direct Cable from ZTE Router • 8 Workstations Connected',
            notes = 'Unmanaged Layer-2 TP-Link switch connected via direct cable from ZTE Gateway Router.'
        WHERE id = 'switch-lab4'
    """)
    # Unmanaged Layer-2 Switches do not have IP addresses or user MACs
    cursor.execute("UPDATE infrastructure_devices SET ip = 'Unmanaged (Layer 2)', mac = '—' WHERE category = 'switch'")
    cursor.execute("UPDATE labs SET switch_ip = 'Unmanaged (Layer 2)', switch_mac = '—' WHERE is_offline = 0")

    # Synchronize Labs subnets and names
    cursor.execute("UPDATE labs SET subnet = '192.168.1.0/24' WHERE is_offline = 0")
    cursor.execute("UPDATE labs SET name = 'Lab 2 (Basic Lab): 7 Systems' WHERE id = 'lab-2'")
    cursor.execute("UPDATE labs SET name = 'Lab 4 Hall: 8 Systems' WHERE id = 'lab-4'")

    # Convert any lingering 10.123.122.x device IPs to 192.168.1.x
    cursor.execute("UPDATE devices SET ip = replace(ip, '10.123.122.', '192.168.1.') WHERE ip LIKE '10.123.122.%'")
    cursor.execute("UPDATE infrastructure_devices SET ip = replace(ip, '10.123.122.', '192.168.1.') WHERE ip LIKE '10.123.122.%'")
    cursor.execute("UPDATE labs SET subnet = '192.168.1.0/24' WHERE subnet LIKE '10.123.122.%'")
    conn.commit()
    conn.close()

# Auto-initialize DB on import
init_db()
