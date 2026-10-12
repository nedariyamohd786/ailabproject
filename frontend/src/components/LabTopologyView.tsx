import React, { useState } from 'react';
import type { LabItem, LabDevice } from '../types';
import { SwitchModal } from './SwitchModal';
import { DeviceModal } from './DeviceModal';
import {
  ArrowLeft,
  Network,
  Server,
  Cpu,
  Database,
  HardDrive,
  ShieldAlert,
  PlusCircle,
  Wifi,
} from 'lucide-react';

interface Props {
  lab: LabItem;
  onBack: () => void;
  onOpenManualModal?: (labId: string) => void;
}

export const LabTopologyView: React.FC<Props> = ({
  lab,
  onBack,
  onOpenManualModal,
}) => {
  const [selectedDevice, setSelectedDevice] = useState<LabDevice | null>(null);
  const [isSwitchModalOpen, setIsSwitchModalOpen] = useState(false);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Navigation & Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-cyan-400 border border-slate-800 transition-all shadow-md group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to 4-Lab Infrastructure Overview</span>
        </button>

        <div className="flex items-center gap-2.5">
          {lab.is_offline ? (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1.5 font-mono">
              <ShieldAlert className="w-3.5 h-3.5" /> AIR-GAPPED // ISOLATED OFFLINE LAB
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5 font-mono">
              <Wifi className="w-3.5 h-3.5" /> ACTIVE SUBNET LINK ({lab.subnet})
            </span>
          )}

          {lab.is_offline && onOpenManualModal && (
            <button
              onClick={() => onOpenManualModal(lab.id)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-cyan-600/20 hover:bg-cyan-600/40 text-cyan-300 border border-cyan-500/30 text-xs font-mono font-medium transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5" /> Add / Edit PC Record
            </button>
          )}
        </div>
      </div>

      {/* Lab Topology Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-cyan-950/40 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs uppercase tracking-widest text-cyan-400 font-mono font-bold">
              Lab Network Architecture & Topology Tree
            </span>
            <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
              <Network className="w-6 h-6 text-cyan-400" />
              {lab.name}
            </h2>
            <p className="text-sm text-slate-400 max-w-2xl">{lab.description}</p>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs">
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-center min-w-[100px]">
              <span className="text-slate-400">Total PCs</span>
              <div className="text-xl font-bold text-white mt-0.5">{lab.pc_count} PCs</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-center min-w-[100px]">
              <span className="text-slate-400">Online Link</span>
              <div className="text-xl font-bold text-emerald-400 mt-0.5">{lab.online_count} Active</div>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Hierarchical Topology Graph */}
      <div className="p-6 sm:p-8 rounded-2xl bg-slate-950 border border-slate-800 shadow-2xl relative space-y-8 overflow-hidden">
        {/* Background Network Grid Pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none" />

        {/* Level 1: Core Gateway Router Node */}
        <div className="flex flex-col items-center relative z-10">
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-700/80 shadow-lg flex items-center gap-3.5 max-w-md w-full">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              <Server className="w-5 h-5" />
            </div>
            <div className="flex-1 font-mono text-xs">
              <div className="text-[10px] uppercase tracking-wider text-cyan-400 font-bold">
                Level 01 // Core Network Gateway
              </div>
              <div className="text-sm font-bold text-white">ZTE F670L Gateway Router</div>
              <div className="text-slate-400">IP: 192.168.1.1 • Gigabit Optical Gateway</div>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              UP
            </span>
          </div>

          {/* Vertical Connecting Trunk Line */}
          <div className="w-0.5 h-10 bg-gradient-to-b from-cyan-500 to-cyan-500/40 my-1 animate-pulse" />
        </div>

        {/* Level 2: Netgear 24-Port Switch Node (Interactive with Hover/Click) */}
        <div className="flex flex-col items-center relative z-10">
          <div
            onClick={() => setIsSwitchModalOpen(true)}
            className="p-5 rounded-2xl bg-slate-900 border-2 border-cyan-500/50 hover:border-cyan-400 transition-all cursor-pointer shadow-[0_0_25px_rgba(6,182,212,0.2)] max-w-lg w-full group relative"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <div className="p-3 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 group-hover:scale-105 transition-transform">
                  <Network className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-cyan-400 font-mono font-bold flex items-center gap-1.5">
                    <span>Level 02 // Lab Access Switch</span>
                    <span className="text-slate-500">• (Click to Inspect 24 Ports)</span>
                  </div>
                  <h4 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                    {lab.switch_name}
                  </h4>
                  <p className="text-xs text-slate-300 font-mono">
                    Model: <strong className="text-slate-100">{lab.switch_model}</strong>
                  </p>
                </div>
              </div>
              <span className="text-cyan-400 text-xs font-mono group-hover:translate-x-1 transition-transform">
                Details →
              </span>
            </div>

            {/* Switch Specs Bar */}
            <div className="mt-3.5 pt-3 border-t border-slate-800 grid grid-cols-3 gap-2 text-center text-xs font-mono">
              <div className="p-1.5 rounded bg-slate-950/60 border border-slate-800">
                <span className="text-[10px] text-slate-400">Total Ports:</span>
                <div className="font-bold text-white">{lab.switch_ports} Ports</div>
              </div>
              <div className="p-1.5 rounded bg-slate-950/60 border border-slate-800">
                <span className="text-[10px] text-slate-400">Port Speed:</span>
                <div className="font-bold text-cyan-400">{lab.switch_speed}</div>
              </div>
              <div className="p-1.5 rounded bg-slate-950/60 border border-slate-800">
                <span className="text-[10px] text-slate-400">Active Links:</span>
                <div className="font-bold text-emerald-400">{lab.pc_count} Connected</div>
              </div>
            </div>
          </div>

          {/* Distribution Trunk Bus */}
          <div className="w-0.5 h-8 bg-cyan-500/40 my-1" />
          <div className="w-full max-w-5xl h-0.5 bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
          <div className="w-0.5 h-6 bg-cyan-500/40" />
        </div>

        {/* Level 3: Connected Workstations Grid (11 PCs in Lab 1, etc.) */}
        <div className="relative z-10 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400 font-semibold uppercase tracking-wider">
              Connected Lab Workstations ({lab.devices.length} Devices)
            </span>
            <span className="text-slate-400">
              Click any workstation card to inspect full hardware telemetry
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {lab.devices.map((pc) => {
              const isPcOnline = pc.is_online === 1;
              return (
                <div
                  key={pc.id}
                  onClick={() => setSelectedDevice(pc)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer group relative shadow-md ${
                    isPcOnline
                      ? 'bg-slate-900/90 border-slate-800 hover:border-emerald-500/50 hover:shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                      : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700 opacity-80'
                  }`}
                >
                  {/* Top Bar: Port & Online Dot */}
                  <div className="flex items-center justify-between mb-2 font-mono text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 font-bold border border-slate-700">
                      Port {pc.switch_port}
                    </span>
                    <span
                      className={`flex items-center gap-1.5 font-bold ${
                        isPcOnline ? 'text-emerald-400' : 'text-slate-500'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isPcOnline ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'
                        }`}
                      />
                      {isPcOnline ? 'ONLINE' : 'OFFLINE'}
                    </span>
                  </div>

                  {/* Device Title */}
                  <div className="space-y-0.5 mb-2.5">
                    <h5 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors truncate">
                      {pc.name}
                    </h5>
                    <div className="text-xs font-mono text-cyan-400/90 font-semibold">
                      {pc.ip}
                    </div>
                  </div>

                  {/* Hardware Quick Summary */}
                  <div className="space-y-1 text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-800/80">
                    <div className="flex items-center gap-1.5 truncate" title={pc.processor}>
                      <Cpu className="w-3 h-3 text-cyan-400 shrink-0" />
                      <span className="truncate">{pc.processor}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Database className="w-3 h-3 text-purple-400" />
                        <span>{pc.ram}</span>
                      </span>
                      <span className="flex items-center gap-1.5">
                        <HardDrive className="w-3 h-3 text-blue-400" />
                        <span>{pc.storage}</span>
                      </span>
                    </div>
                  </div>

                  {/* Hover prompt */}
                  <div className="mt-2 text-[10px] text-cyan-400 font-mono opacity-0 group-hover:opacity-100 transition-opacity text-right">
                    Inspect Specs →
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Switch Inspection Modal */}
      {isSwitchModalOpen && (
        <SwitchModal
          lab={lab}
          devices={lab.devices}
          onClose={() => setIsSwitchModalOpen(false)}
          onSelectDevice={(dev) => {
            setIsSwitchModalOpen(false);
            setSelectedDevice(dev);
          }}
        />
      )}

      {/* Workstation Hardware Inspection Modal */}
      {selectedDevice && (
        <DeviceModal
          device={selectedDevice}
          onClose={() => setSelectedDevice(null)}
        />
      )}
    </div>
  );
};
