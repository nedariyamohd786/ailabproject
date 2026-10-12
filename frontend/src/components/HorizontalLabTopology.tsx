import React, { useState } from 'react';
import type { LabItem, LabDevice } from '../types';
import { DeviceHoverCard, SwitchHoverCard } from './DeviceHoverCard';
import { DeviceModal } from './DeviceModal';
import { SwitchModal } from './SwitchModal';
import {
  ArrowLeft,
  Server,
  Network,
  Laptop,
  Cpu,
  Database,
  HardDrive,
  ShieldAlert,
  Scan,
  CheckCircle2,
  PlusCircle,
  Wifi,
  ExternalLink,
} from 'lucide-react';

interface Props {
  lab: LabItem;
  allLabs: LabItem[];
  onSelectLab: (labId: string) => void;
  onBack: () => void;
  onScanSubnet: () => void;
  onSetAllOnline: () => void;
  isScanning: boolean;
  onOpenManualModal?: (labId: string) => void;
}

export const HorizontalLabTopology: React.FC<Props> = ({
  lab,
  allLabs,
  onSelectLab,
  onBack,
  onScanSubnet,
  onSetAllOnline,
  isScanning,
  onOpenManualModal,
}) => {
  // Hover states for pop-out cards
  const [hoveredDevice, setHoveredDevice] = useState<LabDevice | null>(null);
  const [isSwitchHovered, setIsSwitchHovered] = useState(false);

  // Click modal states
  const [selectedDevice, setSelectedDevice] = useState<LabDevice | null>(null);
  const [isSwitchModalOpen, setIsSwitchModalOpen] = useState(false);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Navigation & Lab Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl font-mono text-xs">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-cyan-400 border border-slate-800 hover:border-cyan-500/40 transition-all group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>← Back to 4-Line Map</span>
          </button>

          <div className="hidden sm:flex items-center gap-1.5 text-slate-400">
            <span>SWITCH LAB:</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {allLabs.map((l) => (
              <button
                key={l.id}
                onClick={() => onSelectLab(l.id)}
                className={`px-3 py-1.5 rounded-xl transition-all ${
                  lab.id === l.id
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                    : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {l.name.split(':')[0]} ({l.pc_count} PCs)
              </button>
            ))}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={onScanSubnet}
            disabled={isScanning}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-all shadow-md disabled:opacity-50"
          >
            <Scan className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
            <span>{isScanning ? 'Scanning...' : 'Scan Subnet'}</span>
          </button>

          <button
            onClick={onSetAllOnline}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 font-semibold text-xs transition-all"
            title="Set all workstations to online"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Set All Online</span>
          </button>

          {lab.is_offline && onOpenManualModal && (
            <button
              onClick={() => onOpenManualModal(lab.id)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5 text-amber-400" />
              <span>Add / Edit PC</span>
            </button>
          )}
        </div>
      </div>

      {/* Lab Header Summary */}
      <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/40 border border-slate-800 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-400 font-bold uppercase tracking-wider mb-1">
            <span>HORIZONTAL TOPOLOGY SCHEMATIC</span>
            <span className="text-slate-500">•</span>
            {lab.is_offline ? (
              <span className="text-amber-400 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" /> AIR-GAPPED ISOLATED LAB (NO INTERNET)
              </span>
            ) : (
              <span className="text-emerald-400 flex items-center gap-1">
                <Wifi className="w-3.5 h-3.5" /> ACTIVE SUBNET ({lab.subnet})
              </span>
            )}
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Network className="w-6 h-6 text-cyan-400" />
            {lab.name}
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl font-mono">
            {lab.description}
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center min-w-[100px]">
            <span className="text-slate-400 text-[10px]">Workstations</span>
            <div className="text-lg font-bold text-white mt-0.5">{lab.pc_count} PCs</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center min-w-[100px]">
            <span className="text-slate-400 text-[10px]">Live Verified</span>
            <div className="text-lg font-bold text-emerald-400 mt-0.5">{lab.online_count} Online</div>
          </div>
        </div>
      </div>

      {/* MAIN HORIZONTAL GRAPHIC TOPOLOGY CANVAS */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-950 border border-slate-800 shadow-2xl relative overflow-hidden">
        {/* Subtle Cyber Grid Background */}
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px] opacity-40 pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start gap-8 lg:gap-12">
          {/* LEFT COLUMN: THE NETGEAR 24-PORT 100MBPS SWITCH (With Instant Hover Pop-Out) */}
          <div className="w-full lg:w-80 shrink-0 relative">
            <div className="text-[11px] font-mono text-slate-400 font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-cyan-400" />
              <span>Lab Access Switch (Start Node)</span>
            </div>

            {/* Graphical Switch Chassis Card */}
            <div
              onMouseEnter={() => setIsSwitchHovered(true)}
              onMouseLeave={() => setIsSwitchHovered(false)}
              onClick={() => setIsSwitchModalOpen(true)}
              className="p-5 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-cyan-500/60 hover:border-cyan-300 transition-all cursor-pointer shadow-[0_0_30px_rgba(6,182,212,0.25)] relative group"
            >
              {/* Metallic Faceplate Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                    <Server className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-white group-hover:text-cyan-300 transition-colors">
                      {lab.switch_name}
                    </div>
                    <div className="text-[10px] text-cyan-400 font-mono">
                      {lab.switch_model}
                    </div>
                  </div>
                </div>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
              </div>

              {/* Graphical 24-Port Visual Matrix LED Preview */}
              <div className="my-4 p-3 rounded-xl bg-black/60 border border-slate-800 font-mono">
                <div className="text-[9px] text-slate-400 uppercase tracking-widest mb-1.5 flex justify-between">
                  <span>Netgear ProSAFE 24-Port LED Faceplate</span>
                  <span className="text-cyan-400">{lab.switch_speed}</span>
                </div>
                {/* 2 Rows of 12 RJ45 Ports */}
                <div className="grid grid-cols-12 gap-1 py-1">
                  {Array.from({ length: 24 }).map((_, idx) => {
                    const portNum = idx + 1;
                    const isPortActive = portNum <= lab.pc_count;
                    return (
                      <div
                        key={portNum}
                        title={`Port ${portNum}: ${isPortActive ? 'Connected' : 'Empty'}`}
                        className={`h-4 rounded-sm flex items-center justify-center text-[7px] font-bold border transition-colors ${
                          isPortActive
                            ? 'bg-emerald-500/30 border-emerald-400 text-emerald-200 shadow-[0_0_6px_rgba(16,185,129,0.5)]'
                            : 'bg-slate-900 border-slate-800 text-slate-600'
                        }`}
                      >
                        {portNum}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Switch Specs Metrics */}
              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono pt-1 text-slate-300">
                <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800/80">
                  <span className="text-slate-400 text-[9px] block">Capacity:</span>
                  <span className="font-bold text-white">{lab.switch_ports} Ports</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800/80">
                  <span className="text-slate-400 text-[9px] block">Active Links:</span>
                  <span className="font-bold text-emerald-400">{lab.pc_count} Connected</span>
                </div>
              </div>

              <div className="mt-3 text-[10px] font-mono text-cyan-400/90 flex items-center justify-between pt-2 border-t border-slate-800">
                <span>(Hover for Specs • Click for Panel)</span>
                <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>

            {/* Instant Floating Hover Pop-Out Card for Switch */}
            {isSwitchHovered && (
              <div className="absolute top-full left-0 mt-3 z-50">
                <SwitchHoverCard lab={lab} />
              </div>
            )}
          </div>

          {/* RIGHT / MAIN CANVAS: HORIZONTAL CONNECTED WORKSTATIONS (With Hover Pop-Out for each PC) */}
          <div className="flex-1 w-full space-y-3">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 font-bold uppercase tracking-wider pb-1">
              <span>
                Connected Workstations via Netgear Switch ({lab.devices.length} Devices)
              </span>
              <span className="text-cyan-400/90 lowercase text-[10px] font-normal">
                Point mouse at any PC icon to pop out hardware specs
              </span>
            </div>

            {/* Grid of Workstation Nodes in Horizontal Patch Flow */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {lab.devices.map((pc) => {
                const isOnline = pc.is_online === 1;
                const isHovered = hoveredDevice?.id === pc.id;

                return (
                  <div
                    key={pc.id}
                    onMouseEnter={() => setHoveredDevice(pc)}
                    onMouseLeave={() => setHoveredDevice(null)}
                    onClick={() => setSelectedDevice(pc)}
                    className={`relative p-4 rounded-2xl border transition-all cursor-pointer group shadow-lg ${
                      isOnline
                        ? 'bg-slate-900/90 border-slate-800 hover:border-emerald-400/70 hover:shadow-[0_0_25px_rgba(16,185,129,0.2)]'
                        : 'bg-slate-950/70 border-slate-800/70 hover:border-slate-700 opacity-85'
                    }`}
                  >
                    {/* Top Bar: Switch Port Link & Online/Offline LED */}
                    <div className="flex items-center justify-between mb-2 font-mono text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 font-bold border border-slate-700 text-[10px]">
                          Port {pc.switch_port}
                        </span>
                        {pc.is_host_machine === 1 && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                            HOST
                          </span>
                        )}
                      </div>

                      <span
                        className={`flex items-center gap-1.5 text-[10px] font-bold ${
                          isOnline ? 'text-emerald-400' : 'text-slate-500'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isOnline ? 'bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-slate-600'
                          }`}
                        />
                        {isOnline ? 'ONLINE' : 'OFFLINE'}
                      </span>
                    </div>

                    {/* PC Title & Icon */}
                    <div className="flex items-start gap-2.5 mb-2.5">
                      <div
                        className={`p-2 rounded-xl border group-hover:scale-105 transition-transform ${
                          isOnline
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                            : 'bg-slate-800 border-slate-700 text-slate-400'
                        }`}
                      >
                        <Laptop className="w-5 h-5" />
                      </div>
                      <div className="space-y-0.5 overflow-hidden">
                        <h4 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors truncate">
                          {pc.name}
                        </h4>
                        <div className="text-xs font-mono text-cyan-400/90 font-semibold truncate">
                          {pc.ip}
                        </div>
                      </div>
                    </div>

                    {/* Hardware Quick Summary Bar */}
                    <div className="pt-2 border-t border-slate-800/80 font-mono text-[10px] space-y-1 text-slate-400">
                      <div className="flex items-center gap-1.5 truncate" title={pc.processor}>
                        <Cpu className="w-3 h-3 text-cyan-400 shrink-0" />
                        <span className="truncate">{pc.processor}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1">
                          <Database className="w-3 h-3 text-purple-400" />
                          <span>{pc.ram}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <HardDrive className="w-3 h-3 text-blue-400" />
                          <span>{pc.storage}</span>
                        </span>
                      </div>
                    </div>

                    {/* Instant Hover Pop-Out Window for this PC */}
                    {isHovered && (
                      <div className="absolute bottom-full left-0 mb-2 z-50">
                        <DeviceHoverCard device={pc} labName={lab.name} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Workstation Hardware Modal (Pin View) */}
      {selectedDevice && (
        <DeviceModal
          device={selectedDevice}
          onClose={() => setSelectedDevice(null)}
        />
      )}

      {/* Switch 24-Port Faceplate Modal */}
      {isSwitchModalOpen && (
        <SwitchModal
          lab={lab}
          devices={lab.devices}
          onClose={() => setIsSwitchModalOpen(false)}
          onSelectDevice={(d) => {
            setIsSwitchModalOpen(false);
            setSelectedDevice(d);
          }}
        />
      )}
    </div>
  );
};
