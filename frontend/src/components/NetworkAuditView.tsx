import React, { useState, useEffect, useMemo, useCallback } from 'react';
import type { AuditDevice, AuditSummary, DiscoveredRouterHost } from '../types';
import { api } from '../services/api';
import {
  Server,
  Radio,
  Wifi,
  Tv,
  Printer,
  Camera,
  Layers,
  Search,
  Download,
  HelpCircle,
  Edit2,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Shield,
  X,
  Sparkles,
} from 'lucide-react';

type FilterCategory = 'all' | 'pc' | 'router' | 'switch' | 'wired' | 'wireless' | 'online' | 'offline';

export const NetworkAuditView: React.FC = () => {
  const [devices, setDevices] = useState<AuditDevice[]>([]);
  const [summary, setSummary] = useState<AuditSummary | null>(null);
  const [discoveredHosts, setDiscoveredHosts] = useState<DiscoveredRouterHost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [scanMessage, setScanMessage] = useState<string | null>(null);

  // Filter & Search states
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLabFilter, setSelectedLabFilter] = useState<string>('all');

  // Modals
  const [editingDevice, setEditingDevice] = useState<AuditDevice | null>(null);
  const [editIp, setEditIp] = useState('');
  const [editMac, setEditMac] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editSuccessMessage, setEditSuccessMessage] = useState<string | null>(null);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  // Fetch complete audit report (supports silent 30s auto-refresh)
  const fetchAuditData = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setIsLoading(true);
      const res = await api.getAuditReport();
      if (res && res.devices) {
        setDevices(res.devices);
        setSummary(res.summary);
        setDiscoveredHosts(res.discovered_router_hosts || []);
      }
    } catch (err) {
      console.error('Failed to load network audit report:', err);
    } finally {
      if (!isSilent) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAuditData(false);
    const interval = setInterval(() => {
      // Don't disturb user if they are currently editing a device in the modal
      if (!editingDevice) {
        fetchAuditData(true);
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchAuditData, editingDevice]);

  // Trigger Live Network Subnet Scan
  const handleTriggerScan = async () => {
    setIsScanning(true);
    setScanMessage('Scanning ARP tables & pinging network nodes...');
    try {
      await api.triggerScan();
      await fetchAuditData();
      setScanMessage('Network scan complete! Live states updated.');
      setTimeout(() => setScanMessage(null), 4000);
    } catch (err) {
      console.error('Scan error:', err);
      setScanMessage('Scan error occurred.');
      setTimeout(() => setScanMessage(null), 3000);
    } finally {
      setIsScanning(false);
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (dev: AuditDevice) => {
    setEditingDevice(dev);
    setEditIp(dev.ip === 'Offline (No Internet)' ? '' : dev.ip);
    setEditMac(dev.mac);
    setEditSuccessMessage(null);
  };

  // Save IP / MAC edit
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDevice) return;
    setIsSavingEdit(true);
    try {
      await api.updateDeviceNetwork(editingDevice.id, editIp.trim() || 'Offline', editMac.trim());
      setEditSuccessMessage('IP & MAC updated successfully!');
      await fetchAuditData();
      setTimeout(() => {
        setEditingDevice(null);
        setEditSuccessMessage(null);
      }, 1000);
    } catch (err) {
      console.error('Failed to update device:', err);
      alert('Failed to update device IP/MAC.');
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Export Audit as CSV
  const handleExportCsv = () => {
    if (devices.length === 0) return;
    const headers = [
      'Device ID',
      'Name',
      'Category',
      'Lab / Location',
      'Connection',
      'IP Address',
      'MAC Address',
      'Status',
      'Processor',
      'RAM',
      'Storage',
      'Monitor',
      'Notes',
    ];

    const rows = devices.map((d) => [
      d.id,
      `"${d.name}"`,
      d.category_label,
      `"${d.location}"`,
      d.connection_type,
      d.ip,
      d.mac,
      d.status.toUpperCase(),
      `"${d.processor}"`,
      `"${d.ram}"`,
      `"${d.storage}"`,
      `"${d.os}"`,
      `"${d.notes || ''}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `IANT_Palanpur_Network_Audit_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtered devices calculation
  const filteredDevices = useMemo(() => {
    return devices.filter((dev) => {
      // 1. Category Filter
      if (activeFilter === 'pc' && dev.category !== 'pc') return false;
      if (activeFilter === 'router' && dev.category !== 'router') return false;
      if (activeFilter === 'switch' && dev.category !== 'switch') return false;
      if (activeFilter === 'wired' && !['wired', 'both'].includes(dev.connection_type)) return false;
      if (activeFilter === 'wireless' && !['wireless', 'both'].includes(dev.connection_type)) return false;
      if (activeFilter === 'online' && dev.is_online !== 1) return false;
      if (activeFilter === 'offline' && dev.is_online !== 0) return false;

      // 2. Lab Dropdown Filter
      if (selectedLabFilter !== 'all') {
        if (selectedLabFilter === 'core' && dev.lab_id !== 'core') return false;
        if (selectedLabFilter !== 'core' && dev.lab_id !== selectedLabFilter) return false;
      }

      // 3. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = dev.name.toLowerCase().includes(q);
        const matchIp = dev.ip.toLowerCase().includes(q);
        const matchMac = dev.mac.toLowerCase().includes(q);
        const matchLoc = dev.location.toLowerCase().includes(q);
        const matchCpu = dev.processor.toLowerCase().includes(q);
        const matchBrand = dev.brand.toLowerCase().includes(q);
        return matchName || matchIp || matchMac || matchLoc || matchCpu || matchBrand;
      }

      return true;
    });
  }, [devices, activeFilter, selectedLabFilter, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-mono p-4 sm:p-6 space-y-6">
      {/* ─── Top Strip: Title & Global Actions ─── */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
            <h1 className="text-base sm:text-xl font-black text-white tracking-wide">
              IANT Palanpur Network Audit & Hardware Inventory
            </h1>
            <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              PHASE 3
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Real Router IP/MAC Binding • Subnet Scan Telemetry • 44 Total Campus Nodes
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Run Live Scan Button */}
          <button
            onClick={handleTriggerScan}
            disabled={isScanning}
            className={`px-4 py-2 rounded-xl font-black text-xs flex items-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all ${
              isScanning
                ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 active:scale-95'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
            <span>{isScanning ? 'SCANNING NETWORK...' : 'RUN LIVE NETWORK SCAN'}</span>
          </button>

          {/* Router Guide Button */}
          <button
            onClick={() => setIsGuideOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 font-bold text-xs flex items-center gap-1.5 transition-colors"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Router Setup Guide</span>
          </button>

          {/* Export CSV Button */}
          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Scan notification banner */}
      {scanMessage && (
        <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 animate-fadeIn">
          <Sparkles className="w-4 h-4 shrink-0 text-emerald-400 animate-pulse" />
          <span>{scanMessage}</span>
        </div>
      )}

      {/* ─── Summary KPI Cards (Interactive Filters) ─── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 select-none">
        {/* Card 1: Total Devices */}
        <button
          onClick={() => setActiveFilter('all')}
          className={`p-3 rounded-2xl border text-left transition-all ${
            activeFilter === 'all'
              ? 'bg-cyan-500/15 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.25)]'
              : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="text-[10px] text-slate-400 uppercase font-extrabold flex items-center justify-between">
            <span>Total Nodes</span>
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-xl font-black text-white mt-1">
            {summary ? summary.total_devices : 44}
          </div>
          <div className="text-[9px] text-cyan-400 mt-0.5">All Hardware</div>
        </button>

        {/* Card 2: Total Routers */}
        <button
          onClick={() => setActiveFilter('router')}
          className={`p-3 rounded-2xl border text-left transition-all ${
            activeFilter === 'router'
              ? 'bg-purple-500/15 border-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.25)]'
              : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="text-[10px] text-slate-400 uppercase font-extrabold flex items-center justify-between">
            <span>Routers</span>
            <Radio className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="text-xl font-black text-purple-300 mt-1">
            {summary ? summary.total_routers : 2}
          </div>
          <div className="text-[9px] text-slate-400 mt-0.5">ZTE + i-Ball</div>
        </button>

        {/* Card 3: Total Switches */}
        <button
          onClick={() => setActiveFilter('switch')}
          className={`p-3 rounded-2xl border text-left transition-all ${
            activeFilter === 'switch'
              ? 'bg-blue-500/15 border-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.25)]'
              : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="text-[10px] text-slate-400 uppercase font-extrabold flex items-center justify-between">
            <span>Switches</span>
            <Server className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <div className="text-xl font-black text-blue-300 mt-1">
            {summary ? summary.total_switches : 3}
          </div>
          <div className="text-[9px] text-slate-400 mt-0.5">Netgear & TP-Link</div>
        </button>

        {/* Card 4: Total PCs */}
        <button
          onClick={() => setActiveFilter('pc')}
          className={`p-3 rounded-2xl border text-left transition-all ${
            activeFilter === 'pc'
              ? 'bg-cyan-500/20 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.35)]'
              : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="text-[10px] text-slate-400 uppercase font-extrabold flex items-center justify-between">
            <span>Workstations</span>
            <Tv className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-xl font-black text-cyan-300 mt-1">
            {summary ? summary.total_pcs : 34}
          </div>
          <div className="text-[9px] text-slate-400 mt-0.5">4 Labs (34 Workstations)</div>
        </button>

        {/* Card 5: Total Wired */}
        <button
          onClick={() => setActiveFilter('wired')}
          className={`p-3 rounded-2xl border text-left transition-all ${
            activeFilter === 'wired'
              ? 'bg-sky-500/15 border-sky-400 shadow-[0_0_20px_rgba(14,165,233,0.25)]'
              : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="text-[10px] text-slate-400 uppercase font-extrabold flex items-center justify-between">
            <span>Wired LAN</span>
            <Server className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="text-xl font-black text-sky-300 mt-1">
            {summary ? summary.total_wired : 35}
          </div>
          <div className="text-[9px] text-slate-400 mt-0.5">RJ45 Ethernet</div>
        </button>

        {/* Card 6: Total Wireless */}
        <button
          onClick={() => setActiveFilter('wireless')}
          className={`p-3 rounded-2xl border text-left transition-all ${
            activeFilter === 'wireless'
              ? 'bg-amber-500/15 border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.25)]'
              : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="text-[10px] text-slate-400 uppercase font-extrabold flex items-center justify-between">
            <span>Wireless</span>
            <Wifi className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-xl font-black text-amber-300 mt-1">
            {summary ? summary.total_wireless : 2}
          </div>
          <div className="text-[9px] text-slate-400 mt-0.5">Wi-Fi Links</div>
        </button>

        {/* Card 7: Online Devices */}
        <button
          onClick={() => setActiveFilter('online')}
          className={`p-3 rounded-2xl border text-left transition-all ${
            activeFilter === 'online'
              ? 'bg-emerald-500/15 border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.25)]'
              : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="text-[10px] text-slate-400 uppercase font-extrabold flex items-center justify-between">
            <span>Online</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-black text-emerald-400 mt-1">
            {summary ? summary.total_online : 36}
          </div>
          <div className="text-[9px] text-emerald-400/80 mt-0.5">Active Ping</div>
        </button>

        {/* Card 8: Offline Devices */}
        <button
          onClick={() => setActiveFilter('offline')}
          className={`p-3 rounded-2xl border text-left transition-all ${
            activeFilter === 'offline'
              ? 'bg-rose-500/15 border-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.25)]'
              : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="text-[10px] text-slate-400 uppercase font-extrabold flex items-center justify-between">
            <span>Offline</span>
            <XCircle className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div className="text-xl font-black text-rose-400 mt-1">
            {summary ? summary.total_offline : 8}
          </div>
          <div className="text-[9px] text-slate-400 mt-0.5">Lab 3 Airgap</div>
        </button>
      </div>

      {/* ─── Discovered Live Hosts from Physical Router Bar ─── */}
      {discoveredHosts.length > 0 && (
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-cyan-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Radio className="w-5 h-5 animate-pulse text-cyan-400" />
            </div>
            <div>
              <div className="text-xs font-black text-white flex items-center gap-2">
                <span>Physical Router Discovered Hosts ({discoveredHosts.length})</span>
                <span className="px-1.5 py-0.2 rounded text-[8px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                  LIVE ARP CACHE
                </span>
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                Active IP and MAC addresses detected on your router. Click any host to assign to a PC.
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 max-w-2xl">
            {discoveredHosts.map((h, i) => (
              <div
                key={i}
                className="px-2.5 py-1 rounded-xl bg-slate-950 border border-slate-800 text-[10px] flex items-center gap-2 hover:border-cyan-500/50 transition-colors"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="font-bold text-cyan-300">{h.ip}</span>
                <span className="text-slate-500 text-[9px]">{h.mac}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─── Filter Pills & Search Bar ─── */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Quick filter tabs */}
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
              activeFilter === 'all'
                ? 'bg-cyan-500 text-slate-950'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            All Nodes ({devices.length})
          </button>
          <button
            onClick={() => setActiveFilter('pc')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
              activeFilter === 'pc'
                ? 'bg-cyan-500 text-slate-950'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            PCs ({devices.filter((d) => d.category === 'pc').length})
          </button>
          <button
            onClick={() => setActiveFilter('router')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
              activeFilter === 'router'
                ? 'bg-purple-500 text-slate-950'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            Routers ({devices.filter((d) => d.category === 'router').length})
          </button>
          <button
            onClick={() => setActiveFilter('switch')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
              activeFilter === 'switch'
                ? 'bg-blue-500 text-slate-950'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            Switches ({devices.filter((d) => d.category === 'switch').length})
          </button>
          <button
            onClick={() => setActiveFilter('wired')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
              activeFilter === 'wired'
                ? 'bg-sky-500 text-slate-950'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            Wired LAN
          </button>
          <button
            onClick={() => setActiveFilter('wireless')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
              activeFilter === 'wireless'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            Wireless Wi-Fi
          </button>
          <button
            onClick={() => setActiveFilter('online')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
              activeFilter === 'online'
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            🟢 Online Only
          </button>
          <button
            onClick={() => setActiveFilter('offline')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
              activeFilter === 'offline'
                ? 'bg-rose-500 text-slate-950'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            🔴 Offline Only
          </button>
        </div>

        {/* Search & Lab Dropdown */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          {/* Lab select */}
          <select
            value={selectedLabFilter}
            onChange={(e) => setSelectedLabFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-cyan-400"
          >
            <option value="all">All Locations</option>
            <option value="lab-1">Lab 1 (Software)</option>
            <option value="lab-2">Lab 2 (Basic Lab)</option>
            <option value="lab-3">Lab 3 Hall (Offline)</option>
            <option value="lab-4">Lab 4 Hall</option>
            <option value="core">Core Gateway Rack</option>
          </select>

          {/* Search box */}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by IP, MAC, Name, CPU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>
      </div>

      {/* ─── Master Interactive Inventory Table ─── */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden shadow-xl">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center p-16 text-slate-400">
            <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mb-3" />
            <span>Loading complete campus network audit...</span>
          </div>
        ) : filteredDevices.length === 0 ? (
          <div className="p-16 text-center text-slate-400">
            <div className="text-base font-bold text-slate-300">No matching devices found</div>
            <div className="text-xs text-slate-500 mt-1">Try clearing your search query or category filter.</div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900/90 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-800">
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Device & Hostname</th>
                  <th className="py-3 px-4">Lab / Location</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Connection</th>
                  <th className="py-3 px-4">IP Address (Real)</th>
                  <th className="py-3 px-4">MAC Address (Physical)</th>
                  <th className="py-3 px-4">Hardware Profile</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {filteredDevices.map((dev) => {
                  const isOnline = dev.is_online === 1;
                  return (
                    <tr
                      key={dev.id}
                      className="hover:bg-slate-900/50 transition-colors group"
                    >
                      {/* Status indicator dot */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${
                              isOnline
                                ? 'bg-emerald-400 animate-pulse shadow-[0_0_8px_#4ade80]'
                                : 'bg-rose-500 shadow-[0_0_8px_#f43f5e]'
                            }`}
                          />
                          <span
                            className={`text-[10px] font-bold ${
                              isOnline ? 'text-emerald-300' : 'text-rose-400'
                            }`}
                          >
                            {isOnline ? 'ONLINE' : 'OFFLINE'}
                          </span>
                        </div>
                      </td>

                      {/* Device & Hostname */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`p-1.5 rounded-lg shrink-0 ${
                              dev.category === 'router'
                                ? 'bg-purple-500/20 text-purple-300'
                                : dev.category === 'switch'
                                ? 'bg-blue-500/20 text-blue-300'
                                : dev.category === 'printer'
                                ? 'bg-sky-500/20 text-sky-300'
                                : dev.category === 'nvr'
                                ? 'bg-rose-500/20 text-rose-300'
                                : 'bg-cyan-500/20 text-cyan-300'
                            }`}
                          >
                            {dev.category === 'router' ? (
                              <Radio className="w-4 h-4" />
                            ) : dev.category === 'switch' ? (
                              <Server className="w-4 h-4" />
                            ) : dev.category === 'printer' ? (
                              <Printer className="w-4 h-4" />
                            ) : dev.category === 'nvr' ? (
                              <Camera className="w-4 h-4" />
                            ) : (
                              <Tv className="w-4 h-4" />
                            )}
                          </div>
                          <div>
                            <div className="font-extrabold text-white text-xs group-hover:text-cyan-300 transition-colors">
                              {dev.name}
                            </div>
                            <div className="text-[9px] text-slate-400">
                              {dev.brand} {dev.switch_port > 0 ? `• Port ${dev.switch_port}` : ''}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Lab / Location */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-900 border border-slate-700 text-slate-300">
                          {dev.location}
                        </span>
                      </td>

                      {/* Category */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="text-[11px] text-slate-300 font-bold">
                          {dev.category_label}
                        </span>
                      </td>

                      {/* Connection Type */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        {dev.connection_type === 'wired' ? (
                          <span className="px-2 py-0.5 rounded text-[9px] font-black bg-blue-500/20 text-blue-300 border border-blue-500/40">
                            Wired RJ45
                          </span>
                        ) : dev.connection_type === 'wireless' ? (
                          <span className="px-2 py-0.5 rounded text-[9px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/40">
                            Wireless Wi-Fi
                          </span>
                        ) : dev.connection_type === 'both' ? (
                          <span className="px-2 py-0.5 rounded text-[9px] font-black bg-purple-500/20 text-purple-300 border border-purple-500/40">
                            Wired + Wi-Fi
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[9px] font-black bg-slate-800 text-slate-400 border border-slate-700">
                            Air-Gapped Offline
                          </span>
                        )}
                      </td>

                      {/* IP Address */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <code className="text-cyan-300 font-bold text-xs bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">
                            {dev.ip}
                          </code>
                          <button
                            onClick={() => handleOpenEdit(dev)}
                            className="p-1 text-slate-500 hover:text-cyan-300 rounded hover:bg-slate-800 transition-colors"
                            title="Edit IP / MAC"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                        </div>
                      </td>

                      {/* MAC Address */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <code className="text-purple-300 font-bold text-xs bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">
                          {dev.mac}
                        </code>
                      </td>

                      {/* Hardware Profile Specs */}
                      <td className="py-3 px-4">
                        <div className="text-[10px] text-slate-300 font-mono truncate max-w-xs" title={`${dev.processor} | RAM: ${dev.ram} | Storage: ${dev.storage}`}>
                          <span className="text-white font-bold">{dev.processor}</span>
                          <span className="text-slate-500"> • </span>
                          <span className="text-cyan-300">{dev.ram}</span>
                          <span className="text-slate-500"> • </span>
                          <span className="text-emerald-300">{dev.storage}</span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          onClick={() => handleOpenEdit(dev)}
                          className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-300 border border-slate-800 hover:border-cyan-500/40 text-[10px] font-bold flex items-center gap-1 ml-auto transition-colors"
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>Edit IP/MAC</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ─── MODAL 1: Edit Device IP & MAC ─── */}
      {editingDevice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md rounded-3xl border-2 border-cyan-500/40 bg-slate-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-extrabold text-white">
                  Bind Real IP & MAC Address
                </h3>
              </div>
              <button
                onClick={() => setEditingDevice(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1 text-xs">
              <div className="font-bold text-white">{editingDevice.name}</div>
              <div className="text-slate-400 text-[11px]">Location: {editingDevice.location}</div>
              <div className="text-slate-500 text-[10px]">{editingDevice.processor} • {editingDevice.ram}</div>
            </div>

            {/* Quick Pick from Discovered Router Hosts */}
            {discoveredHosts.length > 0 && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                  Quick Bind from Router Discovered Hosts:
                </label>
                <select
                  onChange={(e) => {
                    const host = discoveredHosts.find((h) => h.ip === e.target.value);
                    if (host) {
                      setEditIp(host.ip);
                      setEditMac(host.mac);
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-cyan-300 focus:outline-none focus:border-cyan-400"
                >
                  <option value="">-- Choose active discovered host --</option>
                  {discoveredHosts.map((h, i) => (
                    <option key={i} value={h.ip}>
                      {h.ip} ({h.mac}) - {h.type}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div>
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                  Static IP Address:
                </label>
                <input
                  type="text"
                  required
                  value={editIp}
                  onChange={(e) => setEditIp(e.target.value)}
                  placeholder="e.g. 10.123.122.119 or 192.168.1.15"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-cyan-300 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                  Physical MAC Address:
                </label>
                <input
                  type="text"
                  required
                  value={editMac}
                  onChange={(e) => setEditMac(e.target.value)}
                  placeholder="e.g. D8-C0-A6-F6-36-0D"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-purple-300 focus:outline-none focus:border-purple-400"
                />
              </div>

              {editSuccessMessage && (
                <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500 text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>{editSuccessMessage}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingDevice(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit}
                  className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs shadow-[0_0_15px_rgba(6,182,212,0.4)]"
                >
                  {isSavingEdit ? 'Saving...' : 'Save & Bind IP'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL 2: ZTE F670L Router Configuration Guide ─── */}
      {isGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border-2 border-cyan-500/40 bg-slate-900 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <Shield className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-black text-white">
                  ZTE F670L Static DHCP IP & MAC Binding Guide
                </h3>
              </div>
              <button
                onClick={() => setIsGuideOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-300 leading-relaxed font-sans">
              <p className="font-mono text-[11px] text-cyan-300 bg-cyan-500/10 p-3 rounded-2xl border border-cyan-500/30">
                💡 <strong>Objective:</strong> Apne ZTE F670L router me har Lab PC ka MAC address bind karke fixed Static IP allocate karein. Is se jab bhi PC on hoga, usko hamesha wahi IP milegi aur humare simulator me uska status 🟢 <strong>Online</strong> dikhayega!
              </p>

              {/* Step 1 */}
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="font-black text-white flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center text-[10px] font-black">1</span>
                  <span>Router Admin Panel Open Karein</span>
                </div>
                <p className="text-slate-400 text-[11px] pl-7">
                  Browser me <code className="text-cyan-400 bg-slate-900 px-1 rounded">http://192.168.1.1</code> ya <code className="text-cyan-400 bg-slate-900 px-1 rounded">http://10.123.122.1</code> open karein. Username: <strong className="text-white">admin</strong>, Password: router ke back sticker par likha password enter karein.
                </p>
              </div>

              {/* Step 2 */}
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="font-black text-white flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center text-[10px] font-black">2</span>
                  <span>DHCP Static Binding / Address Reservation Menu</span>
                </div>
                <p className="text-slate-400 text-[11px] pl-7">
                  Left Navigation Menu me jayein: <strong className="text-cyan-300">Network</strong> $\rightarrow$ <strong className="text-cyan-300">LAN</strong> $\rightarrow$ <strong className="text-cyan-300">DHCP Server</strong> $\rightarrow$ <strong className="text-cyan-300">DHCP Binding (Static IP Lease)</strong>.
                </p>
              </div>

              {/* Step 3 */}
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="font-black text-white flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center text-[10px] font-black">3</span>
                  <span>MAC Address aur Fixed Static IP Enter Karein</span>
                </div>
                <p className="text-slate-400 text-[11px] pl-7">
                  Is audit table se PC ka <code className="text-purple-300">MAC Address</code> copy karein aur uske samne assigned <code className="text-cyan-300">Static IP</code> enter karke <strong className="text-white">Add / Apply</strong> button click karein.
                </p>
              </div>

              {/* Step 4 */}
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="font-black text-white flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center text-[10px] font-black">4</span>
                  <span>PC par IP Renew Karein (Command Prompt)</span>
                </div>
                <p className="text-slate-400 text-[11px] pl-7">
                  Client PC par CMD open karein aur run karein: <code className="text-emerald-400 bg-slate-900 px-1.5 py-0.5 rounded">ipconfig /renew</code>. PC ko turant router se assigned static IP mil jayegi.
                </p>
              </div>

              {/* Step 5 */}
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="font-black text-white flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center text-[10px] font-black">5</span>
                  <span>Simulator me Live Scan Verify Karein</span>
                </div>
                <p className="text-slate-400 text-[11px] pl-7">
                  Is dashboard me <strong className="text-emerald-400">RUN LIVE NETWORK SCAN</strong> button dabayein. Subnet scanner router ke ARP cache aur ICMP ping se live check karega aur PC ke samne 🟢 <strong>Online</strong> status highlight karega!
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-800">
              <button
                onClick={() => setIsGuideOpen(false)}
                className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs shadow-[0_0_15px_rgba(6,182,212,0.4)]"
              >
                Understood / Close Guide
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
