# ailabproject

## IANT Network Architect — Multi-Lab Monitoring & Topology Dashboard

### Overview
A real-time academic infrastructure and workstation hardware telemetry command center built for IANT.
Supports 4 computer laboratories with 37 workstations connected through Netgear 24-Port 100Mbps switches.

- **Lab 1 (Primary Networking & Cloud Lab)**: 11 Workstations
- **Lab 2 (Cybersecurity & Ethical Hacking Lab)**: 9 Workstations
- **Lab 3 (Air-Gapped / Hardware Lab)**: 8 Workstations (Isolated Offline)
- **Lab 4 (Systems & Software Development Lab)**: 9 Workstations

### Key Features
1. **Central Graphical 4-Line Map**:
   - Central Core Gateway (`10.123.122.175`) with 4 glowing circuit lines branching to Labs 1, 2, 3, and 4.
2. **Horizontal Topology Canvas**:
   - Switch-to-PC horizontal layout with Netgear 24-Port 100Mbps Switch faceplate and connected workstations.
3. **Instant Mouse-Hover Telemetry**:
   - Point mouse at any switch or PC icon to pop out hardware profile (IP, MAC, Processor, RAM, Storage, OS, Security).
4. **Subnet Auto-Scan**:
   - Real-time multi-threaded ARP table + ICMP ping sweep detecting online/offline links.
5. **Persistent Offline Storage**:
   - SQLite database preserves all 37 workstation profiles even when devices are powered off or disconnected.

### Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS, Lucide Icons, Vite
- **Backend**: Python 3.12, FastAPI, SQLite, psutil, Windows Native APIs
