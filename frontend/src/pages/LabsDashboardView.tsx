import React, { useState } from 'react';
import type { LabItem, LabDevice, ScanResult } from '../types';
import { api } from '../services/api';
import { DeviceModal } from '../components/DeviceModal';
import { SwitchModal } from '../components/SwitchModal';
import {
  Network,
  Server,
  Layers,
  Radio,
  Scan,
  CheckCircle2,
  PlusCircle,
  Search,
  Filter,
  ArrowRight,
  ShieldAlert,
  Cpu,
  Database,
  HardDrive,
  Laptop,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';

interface Props {
  labs: LabItem[];
  loading: boolean;
  onSelectLab: (labId: string) => void;
  onRefreshLabs: () => void;
  onOpenManualModal: (labId: string) => void;
}

export const LabsDashboardView: React.FC<Props> = ({
  labs,
  loading,
  onSelectLab,
  onRefreshLabs,
  onOpenManualModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLabFilter, setSelectedLabFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'online' | 'offline'>('all');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [isSettingOnline, setIsSettingOnline] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Inspector Modals
  const [selectedDevice, setSelectedDevice] = useState<LabDevice | null>(null);
  const [inspectedSwitchLab, setInspectedSwitchLab] = useState<LabItem | null>(null);

  // Aggregate totals
  const totalWorkstations = labs.reduce((acc, l) => acc + l.pc_count, 0);
  const totalOnline = labs.reduce((acc, l) => acc + l.online_count, 0);
  const totalOffline = labs.reduce((acc, l) => acc + l.offline_count, 0);

  // All devices flattened for search/table
  const allDevices: { device: LabDevice; lab: LabItem }[] = [];
  labs.forEach((l) => {
    l.devices.forEach((d) => {
      allDevices.push({ device: d, lab: l });
    });
  });

  // Filtered devices
  const filteredDevices = allDevices.filter(({ device, lab }) => {
    if (selectedLabFilter !== 'all' && lab.id !== selectedLabFilter) return false;
    if (statusFilter === 'online' && device.is_online !== 1) return false;
    if (statusFilter === 'offline' && device.is_online === 1) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = device.name.toLowerCase().includes(q);
      const matchIp = device.ip.toLowerCase().includes(q);
      const matchMac = device.mac.toLowerCase().includes(q);
      const matchProc = device.processor.toLowerCase().includes(q);
      const matchLab = lab.name.toLowerCase().includes(q);
      if (!matchName && !matchIp && !matchMac && !matchProc && !matchLab) return false;
    }
    return true;
  });

  // Subnet Scan Action
  const handleScanSubnet = async () => {
    setIsScanning(true);
    setActionNotice('Scanning local subnet (ARP table + ICMP Ping Sweep)...');
    try {
      const res = await api.triggerScan();
      if (res.scan) {
        setScanResult(res.scan);
        setActionNotice(
          `Subnet Scan Complete in ${res.scan.scan_duration_ms}ms: ${res.scan.online_count} online devices verified on ${res.scan.subnet}.`
        );
      }
      onRefreshLabs();
    } catch (err: any) {
      setActionNotice(`Scan failed: ${err.message}`);
    } finally {
      setIsScanning(false);
    }
  };

  // Set All Online Action
  const handleSetAllOnline = async () => {
    setIsSettingOnline(true);
    try {
      const res = await api.setOnlineAll();
      setActionNotice(res.message || 'All 37 workstations set to ONLINE status.');
      onRefreshLabs();
    } catch (err: any) {
      setActionNotice(`Failed to update status: ${err.message}`);
    } finally {
      setIsSettingOnline(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Brand Hero Header */}
      <div className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/60 border border-slate-800 shadow-2xl overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute right-0 top-0 w-96 h-96 bg-cyan-500/10 blur-3xl pointer-events-none rounded-full" />
        <div className="absolute left-1/3 bottom-0 w-80 h-80 bg-blue-600/10 blur-3xl pointer-events-none rounded-full" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 tracking-wider flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
                CENTRAL INFRASTRUCTURE PORTAL
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono text-slate-400 border border-slate-800 bg-slate-950/60">
                CAMPUS MULTI-LAB TELEMETRY
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-sky-400 bg-clip-text text-transparent">
                IANT AI Network Monitor Dashboard
              </span>
            </h1>

            <p className="text-sm text-slate-300 max-w-2xl font-sans leading-relaxed">
              Real-time hardware telemetry and topology inspector for 4 academic computer laboratories
              and {totalWorkstations} connected workstations. Supports live ARP subnet discovery and air-gapped offline inventory.
            </p>
          </div>

          {/* Action Button Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleScanSubnet}
              disabled={isScanning}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-slate-950 font-bold text-xs font-mono transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] disabled:opacity-50 active:scale-95"
            >
              <Scan className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
              <span>{isScanning ? 'Scanning Network...' : 'Scan Subnet & Devices'}</span>
            </button>

            <button
              onClick={handleSetAllOnline}
              disabled={isSettingOnline}
              className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 font-semibold text-xs font-mono transition-all disabled:opacity-50"
              title="Mark all workstations online for testing and hardware review"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{isSettingOnline ? 'Setting...' : 'Set All Online'}</span>
            </button>

            <button
              onClick={() => onOpenManualModal('lab-3')}
              className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold text-xs font-mono transition-all"
              title="Add or update hardware specifications for Lab 3 Air-Gapped workstations"
            >
              <PlusCircle className="w-4 h-4 text-amber-400" />
              <span>Manual Entry (Lab 3)</span>
            </button>

            <button
              onClick={onRefreshLabs}
              disabled={loading}
              className="p-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 transition-colors"
              title="Refresh Labs Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Action Notice Notification */}
        {(actionNotice || scanResult) && (
          <div className="mt-4 p-3 rounded-xl bg-cyan-950/60 border border-cyan-800/80 text-xs font-mono text-cyan-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>{actionNotice || (scanResult && `Subnet ${scanResult.subnet}: ${scanResult.online_count} online devices in ${scanResult.scan_duration_ms}ms`)}</span>
            </div>
            {scanResult && (
              <span className="text-[10px] text-cyan-400 bg-cyan-900/50 px-2 py-0.5 rounded border border-cyan-700/50">
                Host: {scanResult.local_host_ip} • Active ARP entries: {scanResult.arp_active_ips.length}
              </span>
            )}
            <button
              onClick={() => {
                setActionNotice(null);
                setScanResult(null);
              }}
              className="text-slate-400 hover:text-white text-xs ml-3"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      {/* Global Telemetry Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>Total Labs</span>
            <Layers className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-1">
            {labs.length} Active Labs
          </div>
          <div className="text-[11px] text-slate-400 font-mono mt-0.5">
            Lab 1, 2, 3 (Offline), 4
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>Workstation Fleet</span>
            <Laptop className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-1">
            {totalWorkstations} PCs
          </div>
          <div className="text-[11px] text-slate-400 font-mono mt-0.5">
            Full Hardware Inventory Cached
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>Online Links</span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">
            {totalOnline} Online
          </div>
          <div className="text-[11px] text-slate-400 font-mono mt-0.5">
            Live Ping / ARP Response
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>Offline / Air-Gapped</span>
            <ShieldAlert className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-400 mt-1">
            {totalOffline} Offline
          </div>
          <div className="text-[11px] text-slate-400 font-mono mt-0.5">
            Lab 3 Isolated (8 PCs)
          </div>
        </div>
      </div>

      {/* Section 1 Core: 4 Interactive Lab Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Server className="w-5 h-5 text-cyan-400" />
              Connected Laboratory Infrastructure
            </h2>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Select any laboratory card below to view its visual Network Topology, Switch faceplate, and Workstations.
            </p>
          </div>
          <span className="text-xs font-mono text-cyan-400 hidden sm:inline">
            Click any Lab to inspect Topology →
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {labs.map((lab) => {
            const isOfflineLab = lab.is_offline;
            return (
              <div
                key={lab.id}
                onClick={() => onSelectLab(lab.id)}
                className={`p-6 rounded-2xl border transition-all cursor-pointer group relative overflow-hidden shadow-xl ${
                  isOfflineLab
                    ? 'bg-slate-900/90 border-amber-500/30 hover:border-amber-400/80 hover:shadow-[0_0_30px_rgba(245,158,11,0.15)]'
                    : 'bg-slate-900/90 border-slate-800 hover:border-cyan-500/60 hover:shadow-[0_0_30px_rgba(6,182,212,0.18)]'
                }`}
              >
                {/* Header Row */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] uppercase tracking-wider font-mono font-bold text-cyan-400">
                        {lab.id.toUpperCase()}
                      </span>
                      {isOfflineLab ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-amber-500/20 text-amber-300 border border-amber-500/40">
                          AIR-GAPPED // ISOLATED
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          ONLINE NETWORK
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">
                      {lab.name}
                    </h3>
                  </div>

                  <span className="p-2 rounded-xl bg-slate-800 text-slate-300 group-hover:bg-cyan-500 group-hover:text-slate-950 transition-all">
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2 mb-4">
                  {lab.description}
                </p>

                {/* Switch Hardware Box */}
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    setInspectedSwitchLab(lab);
                  }}
                  className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-cyan-500/40 transition-colors font-mono text-xs space-y-2 mb-4 group/switch"
                  title="Click to view Hardware Switch faceplate and linked devices"
                >
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="flex items-center gap-1.5 text-cyan-400 font-semibold">
                      <Network className="w-3.5 h-3.5" />
                      {lab.switch_name}
                    </span>
                    <span className="text-[10px] text-cyan-400/80 group-hover/switch:underline flex items-center gap-1">
                      <span>Inspect Switch</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-300">
                    <span>Model: {lab.switch_model}</span>
                    <span className="text-cyan-300 font-bold">{lab.switch_speed}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
                    <span>{lab.switch_ports > 0 ? `${lab.switch_ports}-Port Switch` : 'No Switch'}</span>
                    <span className="text-emerald-400 font-bold">
                      {lab.pc_count} / {lab.switch_ports} Ports Active
                    </span>
                  </div>
                </div>

                {/* Lab Bottom Stats Strip */}
                <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono pt-3 border-t border-slate-800">
                  <div className="p-2 rounded-lg bg-slate-950/50">
                    <div className="text-[10px] text-slate-400">Total PCs</div>
                    <div className="text-sm font-bold text-white mt-0.5">{lab.pc_count} Workstations</div>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950/50">
                    <div className="text-[10px] text-slate-400">Online</div>
                    <div className="text-sm font-bold text-emerald-400 mt-0.5">{lab.online_count} Online</div>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950/50">
                    <div className="text-[10px] text-slate-400">Subnet</div>
                    <div className="text-[11px] font-bold text-slate-300 mt-0.5 truncate" title={lab.subnet}>
                      {lab.subnet}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Workstation Inventory Table & Quick Search */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <Laptop className="w-5 h-5 text-cyan-400" />
              Comprehensive Workstation Hardware Directory
            </h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Live and preserved hardware telemetry (Processor, RAM, Storage, MAC, OS, Switch Port).
            </p>
          </div>

          {/* Search Box */}
          <div className="relative min-w-[260px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search PC name, IP, MAC, CPU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <div className="flex items-center gap-1.5 mr-2 text-slate-400">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter Lab:</span>
          </div>
          {[
            { id: 'all', label: `All Labs (${totalWorkstations})` },
            { id: 'lab-1', label: 'Lab 1 (11 PCs)' },
            { id: 'lab-2', label: 'Lab 2 (7 PCs)' },
            { id: 'lab-3', label: 'Lab 3 Offline (8 PCs)' },
            { id: 'lab-4', label: 'Lab 4 (8 PCs)' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setSelectedLabFilter(item.id)}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                selectedLabFilter === item.id
                  ? 'bg-cyan-500 text-slate-950 font-bold'
                  : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}

          <div className="h-4 w-px bg-slate-800 mx-2" />

          {[
            { id: 'all', label: 'All Status' },
            { id: 'online', label: `Online (${totalOnline})` },
            { id: 'offline', label: `Offline (${totalOffline})` },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setStatusFilter(item.id as any)}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                statusFilter === item.id
                  ? 'bg-emerald-500 text-slate-950 font-bold'
                  : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Directory Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 uppercase tracking-wider">
              <tr>
                <th className="py-3 px-3.5">Workstation</th>
                <th className="py-3 px-3">Lab / Port</th>
                <th className="py-3 px-3">IP & MAC Address</th>
                <th className="py-3 px-3">Processor (CPU)</th>
                <th className="py-3 px-3">RAM</th>
                <th className="py-3 px-3">Storage</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-900/50">
              {filteredDevices.map(({ device, lab }) => {
                const isOnline = device.is_online === 1;
                return (
                  <tr
                    key={device.id}
                    className="hover:bg-slate-800/50 transition-colors group cursor-pointer"
                    onClick={() => setSelectedDevice(device)}
                  >
                    <td className="py-3 px-3.5">
                      <div className="font-bold text-white group-hover:text-cyan-300 transition-colors flex items-center gap-1.5">
                        <span>{device.name}</span>
                        {device.is_host_machine === 1 && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                            HOST
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500">{device.os}</div>
                    </td>

                    <td className="py-3 px-3 text-slate-300">
                      <div>{lab.name.split(':')[0]}</div>
                      <span className="text-[10px] text-cyan-400">Port {device.switch_port}</span>
                    </td>

                    <td className="py-3 px-3">
                      <div className="text-cyan-300 font-semibold">{device.ip}</div>
                      <div className="text-[10px] text-slate-400">{device.mac}</div>
                    </td>

                    <td className="py-3 px-3 text-slate-300 truncate max-w-[160px]" title={device.processor}>
                      <span className="flex items-center gap-1">
                        <Cpu className="w-3 h-3 text-cyan-400 shrink-0" />
                        <span className="truncate">{device.processor}</span>
                      </span>
                    </td>

                    <td className="py-3 px-3 text-purple-300 font-semibold">
                      <span className="flex items-center gap-1">
                        <Database className="w-3 h-3 text-purple-400" />
                        <span>{device.ram}</span>
                      </span>
                    </td>

                    <td className="py-3 px-3 text-blue-300">
                      <span className="flex items-center gap-1">
                        <HardDrive className="w-3 h-3 text-blue-400" />
                        <span>{device.storage}</span>
                      </span>
                    </td>

                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold ${
                          isOnline
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
                          }`}
                        />
                        {isOnline ? 'ONLINE' : 'OFFLINE'}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDevice(device);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-cyan-600 hover:text-slate-950 text-cyan-400 transition-colors text-[11px] font-semibold"
                      >
                        Specs →
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredDevices.length === 0 && (
          <div className="text-center py-10 text-slate-500 font-mono text-xs">
            No workstations match the current search query or filter.
          </div>
        )}
      </div>

      {/* Workstation Specs Modal */}
      {selectedDevice && (
        <DeviceModal
          device={selectedDevice}
          onClose={() => setSelectedDevice(null)}
        />
      )}

      {/* Switch 24-Port Modal */}
      {inspectedSwitchLab && (
        <SwitchModal
          lab={inspectedSwitchLab}
          devices={inspectedSwitchLab.devices}
          onClose={() => setInspectedSwitchLab(null)}
          onSelectDevice={(d) => {
            setInspectedSwitchLab(null);
            setSelectedDevice(d);
          }}
        />
      )}
    </div>
  );
};
