import React, { useState } from 'react';
import type { LabItem, ScanResult } from '../types';
import {
  Network,
  Server,
  Layers,
  Radio,
  Scan,
  CheckCircle2,
  PlusCircle,
  ShieldAlert,
  ArrowRight,
  Laptop,
} from 'lucide-react';

interface Props {
  labs: LabItem[];
  onSelectLab: (labId: string) => void;
  onScanSubnet: () => void;
  onSetAllOnline: () => void;
  isScanning: boolean;
  scanResult: ScanResult | null;
  onOpenManualModal: (labId: string) => void;
}

export const CentralHubGraphic: React.FC<Props> = ({
  labs,
  onSelectLab,
  onScanSubnet,
  onSetAllOnline,
  isScanning,
  scanResult,
  onOpenManualModal,
}) => {
  const [hoveredLabId, setHoveredLabId] = useState<string | null>(null);

  const lab1 = labs.find((l) => l.id === 'lab-1');
  const lab2 = labs.find((l) => l.id === 'lab-2');
  const lab3 = labs.find((l) => l.id === 'lab-3');
  const lab4 = labs.find((l) => l.id === 'lab-4');

  const totalWorkstations = labs.reduce((sum, l) => sum + l.pc_count, 0);
  const totalOnline = labs.reduce((sum, l) => sum + l.online_count, 0);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Hero Headline & Controls */}
      <div className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/70 border border-slate-800 shadow-2xl overflow-hidden">
        {/* Futuristic glowing backdrop */}
        <div className="absolute right-0 top-0 w-96 h-96 bg-cyan-500/10 blur-3xl pointer-events-none rounded-full" />
        <div className="absolute left-1/4 bottom-0 w-80 h-80 bg-blue-600/10 blur-3xl pointer-events-none rounded-full" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 tracking-wider flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
                CENTRAL INFRASTRUCTURE PORTAL
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono text-slate-400 border border-slate-800 bg-slate-950/60">
                4 LABS • 37 WORKSTATIONS
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-sky-400 bg-clip-text text-transparent">
                IANT Network Architect
              </span>
            </h1>

            <p className="text-sm text-slate-300 max-w-2xl font-sans leading-relaxed">
              Interactive 4-Lab Infrastructure Map. Click any connected laboratory node or line
              below to launch its <strong>Horizontal Switch-to-PC Topology</strong> with instant mouse-pointer hardware telemetry.
            </p>
          </div>

          {/* Quick Action Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onScanSubnet}
              disabled={isScanning}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-cyan-400 hover:from-cyan-400 hover:to-cyan-300 text-slate-950 font-bold text-xs font-mono transition-all shadow-[0_0_25px_rgba(6,182,212,0.4)] disabled:opacity-50 active:scale-95"
            >
              <Scan className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
              <span>{isScanning ? 'Scanning Subnet...' : 'Scan Subnet & Devices'}</span>
            </button>

            <button
              onClick={onSetAllOnline}
              className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 font-semibold text-xs font-mono transition-all"
              title="Set all connected workstations to online status"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Set All Online</span>
            </button>

            <button
              onClick={() => onOpenManualModal('lab-3')}
              className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold text-xs font-mono transition-all"
              title="Manage Lab 3 Offline / Air-Gapped Workstation inventory"
            >
              <PlusCircle className="w-4 h-4 text-amber-400" />
              <span>Lab 3 Manual Specs</span>
            </button>
          </div>
        </div>

        {/* Live Scan Status Bar */}
        {scanResult && (
          <div className="mt-4 p-3 rounded-xl bg-cyan-950/70 border border-cyan-700/60 text-xs font-mono text-cyan-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>
                Subnet Scan ({scanResult.subnet}): {scanResult.online_count} online devices verified in {scanResult.scan_duration_ms}ms.
              </span>
            </div>
            <span className="text-[10px] text-cyan-300 bg-cyan-900/60 px-2.5 py-0.5 rounded border border-cyan-600/40">
              Host IP: {scanResult.local_host_ip} • Active ARP Cache: {scanResult.arp_active_ips.length}
            </span>
          </div>
        )}
      </div>

      {/* GRAPHICAL ARCHITECTURE SCHEMATIC (Center Hub -> 4 Connection Lines -> 4 Labs) */}
      <div className="p-6 sm:p-10 rounded-3xl bg-slate-950 border border-slate-800 shadow-2xl relative overflow-hidden">
        {/* Subtle Cyber Grid Background */}
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1.2px,transparent_1.2px)] [background-size:24px_24px] opacity-60 pointer-events-none" />

        {/* Top Info Bar inside Graphic */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-slate-800/80 font-mono text-xs">
          <div className="flex items-center gap-3">
            <span className="text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-4 h-4" />
              Infrastructure Schematic
            </span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-400">Core Gateway: 10.123.122.175</span>
            <span className="text-slate-500">•</span>
            <span className="text-emerald-400 font-bold">{totalOnline}/{totalWorkstations} PCs Online</span>
          </div>

          <div className="text-slate-400 text-[11px]">
            Hover or click any Lab to inspect its <strong>Horizontal Switch & PC Topology</strong>
          </div>
        </div>

        {/* The Graphic Canvas Container */}
        <div className="relative z-10 max-w-5xl mx-auto py-4">
          {/* 4 Laboratory Nodes Grid surrounding the Central Hub */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-14">
            {/* NODE 1: LAB 1 (Top Left) */}
            <div
              onClick={() => onSelectLab('lab-1')}
              onMouseEnter={() => setHoveredLabId('lab-1')}
              onMouseLeave={() => setHoveredLabId(null)}
              className="p-5 rounded-2xl bg-slate-900/90 border-2 border-cyan-500/50 hover:border-cyan-300 hover:shadow-[0_0_30px_rgba(6,182,212,0.3)] transition-all cursor-pointer group relative overflow-hidden"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 group-hover:scale-105 transition-transform">
                    <Network className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-mono font-bold text-cyan-400 tracking-wider">
                      LINE 01 // SUBNET 10.123.122.0/24
                    </span>
                    <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                      {lab1?.name || 'Lab 1'}
                    </h3>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                  {lab1?.pc_count || 11} PCs
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 font-mono text-xs space-y-1 text-slate-300 mb-3">
                <div className="flex justify-between">
                  <span className="text-slate-400">Switch:</span>
                  <span className="font-bold text-cyan-300">Netgear 24-Port 100Mbps</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Active Ports:</span>
                  <span className="text-emerald-400 font-bold">{lab1?.online_count || 11} Online</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-mono text-cyan-400 pt-2 border-t border-slate-800">
                <span className="group-hover:translate-x-1 transition-transform flex items-center gap-1 font-semibold">
                  Open Horizontal Topology <ArrowRight className="w-3.5 h-3.5" />
                </span>
                <span className="text-slate-500 text-[10px]">Netgear Switch → 11 PCs</span>
              </div>
            </div>

            {/* NODE 2: LAB 2 (Top Right) */}
            <div
              onClick={() => onSelectLab('lab-2')}
              onMouseEnter={() => setHoveredLabId('lab-2')}
              onMouseLeave={() => setHoveredLabId(null)}
              className="p-5 rounded-2xl bg-slate-900/90 border-2 border-cyan-500/50 hover:border-cyan-300 hover:shadow-[0_0_30px_rgba(6,182,212,0.3)] transition-all cursor-pointer group relative overflow-hidden"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/40 group-hover:scale-105 transition-transform">
                    <Server className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-mono font-bold text-purple-400 tracking-wider">
                      LINE 02 // SUBNET 10.123.122.0/24
                    </span>
                    <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                      {lab2?.name || 'Lab 2'}
                    </h3>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold font-mono bg-purple-500/20 text-purple-300 border border-purple-500/40">
                  {lab2?.pc_count || 9} PCs
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 font-mono text-xs space-y-1 text-slate-300 mb-3">
                <div className="flex justify-between">
                  <span className="text-slate-400">Switch:</span>
                  <span className="font-bold text-cyan-300">Netgear 24-Port 100Mbps</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Active Ports:</span>
                  <span className="text-emerald-400 font-bold">{lab2?.online_count || 9} Online</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-mono text-cyan-400 pt-2 border-t border-slate-800">
                <span className="group-hover:translate-x-1 transition-transform flex items-center gap-1 font-semibold">
                  Open Horizontal Topology <ArrowRight className="w-3.5 h-3.5" />
                </span>
                <span className="text-slate-500 text-[10px]">Netgear Switch → 9 PCs</span>
              </div>
            </div>
          </div>

          {/* Central Router / Hub Display with Graphic Circuit Lines */}
          <div className="my-8 flex flex-col items-center relative">
            {/* SVG Connecting Fiber Schematic Lines */}
            <div className="w-full max-w-3xl h-24 relative flex items-center justify-center">
              <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="grad-cyan" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.8" />
                    <stop offset="50%" stopColor="#38bdf8" stopOpacity="1" />
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.8" />
                  </linearGradient>
                  <linearGradient id="grad-amber" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#d97706" stopOpacity="0.8" />
                  </linearGradient>
                </defs>

                {/* Line 1 (Center to Top Left) */}
                <path
                  d="M 50% 50% L 10% 0%"
                  stroke="#06b6d4"
                  strokeWidth={hoveredLabId === 'lab-1' ? "4.5" : "2.5"}
                  strokeDasharray="6 4"
                  className={hoveredLabId === 'lab-1' ? "animate-pulse filter drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]" : "animate-pulse"}
                />

                {/* Line 2 (Center to Top Right) */}
                <path
                  d="M 50% 50% L 90% 0%"
                  stroke="#06b6d4"
                  strokeWidth={hoveredLabId === 'lab-2' ? "4.5" : "2.5"}
                  strokeDasharray="6 4"
                  className={hoveredLabId === 'lab-2' ? "animate-pulse filter drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]" : "animate-pulse"}
                />

                {/* Line 3 (Center to Bottom Left - Air-Gapped) */}
                <path
                  d="M 50% 50% L 10% 100%"
                  stroke="#f59e0b"
                  strokeWidth={hoveredLabId === 'lab-3' ? "4" : "2"}
                  strokeDasharray="4 6"
                  className={hoveredLabId === 'lab-3' ? "filter drop-shadow-[0_0_8px_rgba(245,158,11,0.8)]" : ""}
                />

                {/* Line 4 (Center to Bottom Right) */}
                <path
                  d="M 50% 50% L 90% 100%"
                  stroke="#06b6d4"
                  strokeWidth={hoveredLabId === 'lab-4' ? "4.5" : "2.5"}
                  strokeDasharray="6 4"
                  className={hoveredLabId === 'lab-4' ? "animate-pulse filter drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]" : "animate-pulse"}
                />
              </svg>

              {/* Central Core Gateway Badge */}
              <div className="relative z-20 px-6 py-3 rounded-2xl bg-gradient-to-r from-slate-900 via-cyan-950 to-slate-900 border-2 border-cyan-400 shadow-[0_0_35px_rgba(6,182,212,0.4)] flex items-center gap-3">
                <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 animate-pulse">
                  <Radio className="w-5 h-5 text-cyan-400" />
                </div>
                <div className="font-mono text-center">
                  <div className="text-[10px] text-cyan-400 uppercase tracking-widest font-bold">
                    CENTRAL NETWORK CORE // 4 LINES ACTIVE
                  </div>
                  <div className="text-sm font-extrabold text-white">
                    IANT Core Gateway (10.123.122.175)
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Lower 2 Laboratory Nodes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-14">
            {/* NODE 3: LAB 3 (Bottom Left - Offline / Air-Gapped) */}
            <div
              onClick={() => onSelectLab('lab-3')}
              onMouseEnter={() => setHoveredLabId('lab-3')}
              onMouseLeave={() => setHoveredLabId(null)}
              className="p-5 rounded-2xl bg-slate-900/90 border-2 border-amber-500/50 hover:border-amber-400 hover:shadow-[0_0_30px_rgba(245,158,11,0.25)] transition-all cursor-pointer group relative overflow-hidden"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 group-hover:scale-105 transition-transform">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-mono font-bold text-amber-400 tracking-wider">
                      LINE 03 // AIR-GAPPED HARDWARE LAB
                    </span>
                    <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition-colors">
                      {lab3?.name || 'Lab 3 (Offline)'}
                    </h3>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold font-mono bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  {lab3?.pc_count || 8} PCs (Offline)
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 font-mono text-xs space-y-1 text-slate-300 mb-3">
                <div className="flex justify-between">
                  <span className="text-slate-400">Switch:</span>
                  <span className="font-bold text-amber-300">Netgear 24-Port 100Mbps (Offline)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Isolation:</span>
                  <span className="text-amber-400 font-bold">192.168.30.0/24 (Air-Gapped)</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-mono text-amber-400 pt-2 border-t border-slate-800">
                <span className="group-hover:translate-x-1 transition-transform flex items-center gap-1 font-semibold">
                  Open Horizontal Topology <ArrowRight className="w-3.5 h-3.5" />
                </span>
                <span className="text-slate-500 text-[10px]">Netgear Switch → 8 PCs</span>
              </div>
            </div>

            {/* NODE 4: LAB 4 (Bottom Right) */}
            <div
              onClick={() => onSelectLab('lab-4')}
              onMouseEnter={() => setHoveredLabId('lab-4')}
              onMouseLeave={() => setHoveredLabId(null)}
              className="p-5 rounded-2xl bg-slate-900/90 border-2 border-cyan-500/50 hover:border-cyan-300 hover:shadow-[0_0_30px_rgba(6,182,212,0.3)] transition-all cursor-pointer group relative overflow-hidden"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-500/40 group-hover:scale-105 transition-transform">
                    <Laptop className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-mono font-bold text-teal-400 tracking-wider">
                      LINE 04 // SUBNET 10.123.122.0/24
                    </span>
                    <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                      {lab4?.name || 'Lab 4'}
                    </h3>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold font-mono bg-teal-500/20 text-teal-300 border border-teal-500/40">
                  {lab4?.pc_count || 9} PCs
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 font-mono text-xs space-y-1 text-slate-300 mb-3">
                <div className="flex justify-between">
                  <span className="text-slate-400">Switch:</span>
                  <span className="font-bold text-cyan-300">Netgear 24-Port 100Mbps</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Active Ports:</span>
                  <span className="text-emerald-400 font-bold">{lab4?.online_count || 9} Online</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-mono text-cyan-400 pt-2 border-t border-slate-800">
                <span className="group-hover:translate-x-1 transition-transform flex items-center gap-1 font-semibold">
                  Open Horizontal Topology <ArrowRight className="w-3.5 h-3.5" />
                </span>
                <span className="text-slate-500 text-[10px]">Netgear Switch → 9 PCs</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
