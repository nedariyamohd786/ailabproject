# ailabproject

## IANT AI Network Monitor Dashboard — Multi-Lab Infrastructure Telemetry

### Overview
A real-time academic infrastructure and workstation hardware telemetry command center built for IANT.
Supports 4 computer laboratories with 34 workstations connected through dedicated network switches.

- **Lab 1 (Software Lab)**: 11 Workstations • Netgear 24-Port 100Mbps Switch (`192.168.1.60` - `192.168.1.70`)
- **Lab 2 (Basic Lab)**: 7 Workstations • TP-Link 8-Port Switch (`192.168.1.71` - `192.168.1.77`, Port 8 Uplink from Lab 1 Switch)
- **Lab 3 (Air-Gapped / Hardware Lab)**: 8 Workstations (Isolated Offline, No Switch)
- **Lab 4 (Systems & Hall Lab)**: 8 Workstations • TP-Link 12-Port Switch (`192.168.1.81` - `192.168.1.88`, Direct Router Cable)

### Key Features
1. **Central Graphical 4-Line Map**:
   - Central Core Gateway (`192.168.1.1`) with 4 glowing circuit lines branching to Labs 1, 2, 3, and 4.
2. **Horizontal Topology Canvas**:
   - Switch-to-PC horizontal layout with Netgear 24-Port 100Mbps Switch faceplate and connected workstations.
3. **Instant Mouse-Hover Telemetry**:
   - Point mouse at any switch or PC icon to pop out hardware profile (IP, MAC, Processor, RAM, Storage, OS, Security).
4. **Subnet Auto-Scan**:
   - Real-time multi-threaded ARP table + ICMP ping sweep detecting online/offline links.
5. **Persistent Offline Storage**:
   - SQLite database preserves all 35 workstation profiles even when devices are powered off or disconnected.

### Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS, Lucide Icons, Vite
- **Backend**: Python 3.12, FastAPI, SQLite, psutil, Windows Native APIs
