import sqlite3
import os
import platform
import psutil
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional

DB_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
DB_PATH = os.path.join(DB_DIR, "iant_labs.db")

def get_db_connection() -> sqlite3.Connection:
    os.makedirs(DB_DIR, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initializes tables and seeds the 4 Labs and 37 PCs with realistic hardware specs."""
    conn = get_db_connection()
    cursor = conn.cursor()

    # 1. Labs Table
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

    # 2. Devices Table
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
        FOREIGN KEY (lab_id) REFERENCES labs (id)
    )
    """)

    conn.commit()

    # Seed Labs if not present
    cursor.execute("SELECT COUNT(*) FROM labs")
    lab_count = cursor.fetchone()[0]

    if lab_count == 0:
        labs_data = [
            (
                "lab-1",
                "Lab 1 (Primary Networking & Cloud Lab)",
                "High-performance lab configured for Cisco, Red Hat, and Azure training.",
                0,
                "Netgear 24-Port Fast Ethernet Switch",
                "Netgear ProSAFE JFS524 / 24-Port 100Mbps",
                24,
                "100 Mbps",
                "10.123.122.2",
                "28-C6-8E-45-12-01",
                "10.123.122.0/24"
            ),
            (
                "lab-2",
                "Lab 2 (Cybersecurity & Ethical Hacking Lab)",
                "Security operations & penetration testing lab on isolated LAN segment.",
                0,
                "Netgear 24-Port Fast Ethernet Switch",
                "Netgear ProSAFE FS724T / 24-Port Smart Managed",
                24,
                "100 Mbps",
                "10.123.122.3",
                "28-C6-8E-45-12-02",
                "10.123.122.0/24"
            ),
            (
                "lab-3",
                "Lab 3 (Air-Gapped / Offline Hardware Lab)",
                "Completely isolated, air-gapped lab without external internet access.",
                1, # OFFLINE LAB
                "Netgear 24-Port Unmanaged Switch",
                "Netgear JFS524 / 24-Port 100Mbps Standalone",
                24,
                "100 Mbps",
                "192.168.30.1",
                "28-C6-8E-45-12-03",
                "192.168.30.0/24 (Offline)"
            ),
            (
                "lab-4",
                "Lab 4 (Systems & Software Development Lab)",
                "Full-stack development and database administration lab.",
                0,
                "Netgear 24-Port Fast Ethernet Switch",
                "Netgear ProSAFE JFS524 / 24-Port 100Mbps",
                24,
                "100 Mbps",
                "10.123.122.4",
                "28-C6-8E-45-12-04",
                "10.123.122.0/24"
            )
        ]
        cursor.executemany("""
        INSERT INTO labs (id, name, description, is_offline, switch_name, switch_model, switch_ports, switch_speed, switch_ip, switch_mac, subnet)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, labs_data)
        conn.commit()

    # Seed Devices (Total 37: Lab 1 = 11, Lab 2 = 9, Lab 3 = 8, Lab 4 = 9)
    cursor.execute("SELECT COUNT(*) FROM devices")
    device_count = cursor.fetchone()[0]

    if device_count == 0:
        # Detect host specs from this machine
        host_ram_gb = round(psutil.virtual_memory().total / (1024**3))
        host_cores = psutil.cpu_count(logical=True)
        host_processor = f"Intel Core / {host_cores} Logical Cores @ 2.40GHz"
        host_os = f"{platform.system()} {platform.release()}"
        
        # Primary storage disk
        try:
            c_usage = psutil.disk_usage("C:\\")
            host_disk = f"{round(c_usage.total / (1024**3))} GB NVMe SSD"
        except Exception:
            host_disk = "256 GB NVMe SSD"

        now_iso = datetime.now(timezone.utc).isoformat()
        devices_to_insert = []

        # --- LAB 1: 11 PCs (PC01 is this active host laptop!) ---
        # PC01: Host Machine with real IP and MAC
        devices_to_insert.append((
            "lab1-pc01",
            "lab-1",
            "IANT-LAB1-PC01 (Instructor Host)",
            "10.123.122.119",
            "D8-C0-A6-F6-36-0D",
            1,
            host_processor,
            f"{host_ram_gb} GB DDR4",
            host_disk,
            host_os,
            "Windows Defender (Real-Time Protection Active)",
            1, # Online!
            1, # Is Host Machine!
            now_iso,
            "Active Instructor workstation monitoring the lab."
        ))

        # PC02 to PC11
        lab1_specs = [
            ("Intel Core i5-10400 @ 2.90GHz", "16 GB DDR4", "512 GB NVMe SSD", "Windows 11 Pro 64-bit"),
            ("Intel Core i5-10400 @ 2.90GHz", "16 GB DDR4", "512 GB NVMe SSD", "Windows 11 Pro 64-bit"),
            ("Intel Core i5-11400 @ 2.60GHz", "8 GB DDR4", "256 GB NVMe SSD", "Windows 10 Pro 64-bit"),
            ("Intel Core i5-11400 @ 2.60GHz", "8 GB DDR4", "256 GB NVMe SSD", "Windows 10 Pro 64-bit"),
            ("Intel Core i5-11400 @ 2.60GHz", "8 GB DDR4", "256 GB NVMe SSD", "Windows 10 Pro 64-bit"),
            ("Intel Core i5-10400 @ 2.90GHz", "16 GB DDR4", "512 GB NVMe SSD", "Windows 11 Pro 64-bit"),
            ("Intel Core i3-10100 @ 3.60GHz", "8 GB DDR4", "256 GB SATA SSD", "Windows 10 Pro 64-bit"),
            ("Intel Core i3-10100 @ 3.60GHz", "8 GB DDR4", "256 GB SATA SSD", "Windows 10 Pro 64-bit"),
            ("Intel Core i5-11400 @ 2.60GHz", "16 GB DDR4", "512 GB NVMe SSD", "Windows 11 Pro 64-bit"),
            ("Intel Core i5-10400 @ 2.90GHz", "8 GB DDR4", "256 GB NVMe SSD", "Windows 10 Pro 64-bit"),
        ]

        for i, (cpu, ram, disk, os_name) in enumerate(lab1_specs, start=2):
            pc_num = f"{i:02d}"
            ip = f"10.123.122.{10 + i}"
            mac = f"14-CB-19-89-41-{20 + i:02x}".upper()
            devices_to_insert.append((
                f"lab1-pc{pc_num}",
                "lab-1",
                f"IANT-LAB1-PC{pc_num}",
                ip,
                mac,
                i,
                cpu,
                ram,
                disk,
                os_name,
                "Windows Defender (Active)",
                1, # Online
                0,
                now_iso,
                "Standard Workstation"
            ))

        # --- LAB 2: 9 PCs ---
        lab2_specs = [
            ("Intel Core i7-10700 @ 2.90GHz", "16 GB DDR4", "512 GB NVMe SSD", "Windows 11 Pro"),
            ("Intel Core i7-10700 @ 2.90GHz", "16 GB DDR4", "512 GB NVMe SSD", "Windows 11 Pro"),
            ("Intel Core i5-11400 @ 2.60GHz", "16 GB DDR4", "512 GB NVMe SSD", "Windows 10 Pro"),
            ("Intel Core i5-11400 @ 2.60GHz", "8 GB DDR4", "256 GB NVMe SSD", "Windows 10 Pro"),
            ("Intel Core i5-11400 @ 2.60GHz", "8 GB DDR4", "256 GB NVMe SSD", "Windows 10 Pro"),
            ("Intel Core i5-10400 @ 2.90GHz", "8 GB DDR4", "256 GB NVMe SSD", "Windows 10 Pro"),
            ("Intel Core i5-10400 @ 2.90GHz", "16 GB DDR4", "512 GB NVMe SSD", "Windows 11 Pro"),
            ("Intel Core i7-10700 @ 2.90GHz", "16 GB DDR4", "512 GB NVMe SSD", "Windows 11 Pro"),
            ("Intel Core i5-11400 @ 2.60GHz", "8 GB DDR4", "256 GB NVMe SSD", "Windows 10 Pro"),
        ]
        for i, (cpu, ram, disk, os_name) in enumerate(lab2_specs, start=1):
            pc_num = f"{i:02d}"
            ip = f"10.123.122.{30 + i}"
            mac = f"2C-FD-A1-44-10-{10 + i:02x}".upper()
            devices_to_insert.append((
                f"lab2-pc{pc_num}",
                "lab-2",
                f"IANT-LAB2-PC{pc_num}",
                ip,
                mac,
                i,
                cpu,
                ram,
                disk,
                os_name,
                "Windows Defender (Active)",
                1, # Online
                0,
                now_iso,
                "Cybersecurity Workstation"
            ))

        # --- LAB 3: 8 PCs (OFFLINE LAB / Air-Gapped) ---
        lab3_specs = [
            ("Intel Core i3-9100 @ 3.60GHz", "8 GB DDR4", "1 TB 7200RPM HDD", "Windows 10 Pro (Air-Gapped)"),
            ("Intel Core i3-9100 @ 3.60GHz", "8 GB DDR4", "1 TB 7200RPM HDD", "Windows 10 Pro (Air-Gapped)"),
            ("Intel Core i3-9100 @ 3.60GHz", "8 GB DDR4", "500 GB SATA SSD", "Windows 10 Pro (Air-Gapped)"),
            ("Intel Core i3-9100 @ 3.60GHz", "8 GB DDR4", "500 GB SATA SSD", "Windows 10 Pro (Air-Gapped)"),
            ("Intel Core i5-8400 @ 2.80GHz", "16 GB DDR4", "1 TB HDD + 256GB SSD", "Windows 10 Pro (Air-Gapped)"),
            ("Intel Core i5-8400 @ 2.80GHz", "16 GB DDR4", "1 TB HDD + 256GB SSD", "Windows 10 Pro (Air-Gapped)"),
            ("Intel Core i3-9100 @ 3.60GHz", "8 GB DDR4", "1 TB 7200RPM HDD", "Windows 10 Pro (Air-Gapped)"),
            ("Intel Core i3-9100 @ 3.60GHz", "8 GB DDR4", "1 TB 7200RPM HDD", "Windows 10 Pro (Air-Gapped)"),
        ]
        for i, (cpu, ram, disk, os_name) in enumerate(lab3_specs, start=1):
            pc_num = f"{i:02d}"
            ip = f"192.168.30.{100 + i}" # Air-gapped subnet
            mac = f"70-85-C2-91-33-{10 + i:02x}".upper()
            devices_to_insert.append((
                f"lab3-pc{pc_num}",
                "lab-3",
                f"IANT-LAB3-PC{pc_num} (Offline)",
                ip,
                mac,
                i,
                cpu,
                ram,
                disk,
                os_name,
                "Windows Defender (Offline Database)",
                0, # OFFLINE by default
                0,
                now_iso,
                "Air-Gapped Hardware Lab - No external internet"
            ))

        # --- LAB 4: 9 PCs ---
        lab4_specs = [
            ("Intel Core i5-11400 @ 2.60GHz", "16 GB DDR4", "512 GB NVMe SSD", "Windows 11 Pro"),
            ("Intel Core i5-11400 @ 2.60GHz", "16 GB DDR4", "512 GB NVMe SSD", "Windows 11 Pro"),
            ("Intel Core i5-10400 @ 2.90GHz", "8 GB DDR4", "256 GB NVMe SSD", "Windows 10 Pro"),
            ("Intel Core i5-10400 @ 2.90GHz", "8 GB DDR4", "256 GB NVMe SSD", "Windows 10 Pro"),
            ("Intel Core i7-10700 @ 2.90GHz", "32 GB DDR4", "1 TB NVMe SSD", "Windows 11 Pro"),
            ("Intel Core i5-11400 @ 2.60GHz", "16 GB DDR4", "512 GB NVMe SSD", "Windows 11 Pro"),
            ("Intel Core i5-10400 @ 2.90GHz", "8 GB DDR4", "256 GB NVMe SSD", "Windows 10 Pro"),
            ("Intel Core i5-10400 @ 2.90GHz", "8 GB DDR4", "256 GB NVMe SSD", "Windows 10 Pro"),
            ("Intel Core i7-10700 @ 2.90GHz", "16 GB DDR4", "512 GB NVMe SSD", "Windows 11 Pro"),
        ]
        for i, (cpu, ram, disk, os_name) in enumerate(lab4_specs, start=1):
            pc_num = f"{i:02d}"
            ip = f"10.123.122.{60 + i}"
            mac = f"54-E1-AD-22-80-{10 + i:02x}".upper()
            devices_to_insert.append((
                f"lab4-pc{pc_num}",
                "lab-4",
                f"IANT-LAB4-PC{pc_num}",
                ip,
                mac,
                i,
                cpu,
                ram,
                disk,
                os_name,
                "Windows Defender (Active)",
                1, # Online
                0,
                now_iso,
                "Development & Database Workstation"
            ))

        cursor.executemany("""
        INSERT INTO devices (id, lab_id, name, ip, mac, switch_port, processor, ram, storage, os, security, is_online, is_host_machine, last_seen, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, devices_to_insert)
        conn.commit()

    conn.close()

# Auto-initialize DB on import
init_db()
