import React from 'react';
import type { LabDevice, LabItem } from '../types';
import {
  Laptop,
  Cpu,
  Database,
  HardDrive,
  Network,
  ShieldCheck,
  Radio,
  Server,
} from 'lucide-react';

interface DeviceHoverCardProps {
  device: LabDevice;
  labName?: string;
  position?: { x: number; y: number };
}

export const DeviceHoverCard: React.FC<DeviceHoverCardProps> = ({
  device,
  labName,
}) => {
  const isOnline = device.is_online === 1;

  return (
    <div className="w-80 rounded-2xl bg-slate-900/95 backdrop-blur-md border border-cyan-500/40 shadow-[0_10px_35px_rgba(0,0,0,0.8),0_0_25px_rgba(6,182,212,0.25)] p-4 text-xs font-mono text-slate-200 pointer-events-none animate-fadeIn z-50">
      {/* Header */}
      <div className="flex items-start justify-between border-b border-slate-800 pb-2.5 mb-2.5">
        <div className="flex items-center gap-2">
          <div
            className={`p-1.5 rounded-lg border ${
              isOnline
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
          >
            <Laptop className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-white text-sm flex items-center gap-1.5">
              <span>{device.name}</span>
              {device.is_host_machine === 1 && (
                <span className="px-1 py-0.2 rounded text-[9px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                  HOST
                </span>
              )}
            </div>
            <div className="text-[10px] text-slate-400">
              {labName || 'Lab Workstation'} • Port {device.switch_port}
            </div>
          </div>
        </div>

        <span
          className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 ${
            isOnline
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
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
      </div>

      {/* Specifications Grid */}
      <div className="space-y-2">
        <div className="flex items-center justify-between p-1.5 rounded-lg bg-slate-950/70 border border-slate-800">
          <span className="text-slate-400 flex items-center gap-1">
            <Network className="w-3 h-3 text-cyan-400" /> IP Address:
          </span>
          <span className="font-bold text-cyan-300">{device.ip}</span>
        </div>

        <div className="flex items-center justify-between p-1.5 rounded-lg bg-slate-950/70 border border-slate-800">
          <span className="text-slate-400 flex items-center gap-1">
            <Network className="w-3 h-3 text-purple-400" /> MAC Address:
          </span>
          <span className="font-bold text-slate-200">{device.mac}</span>
        </div>

        <div className="flex items-center justify-between p-1.5 rounded-lg bg-slate-950/70 border border-slate-800">
          <span className="text-slate-400 flex items-center gap-1">
            <Cpu className="w-3 h-3 text-cyan-400" /> Processor:
          </span>
          <span className="font-semibold text-slate-200 truncate max-w-[170px]" title={device.processor}>
            {device.processor}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <div className="p-1.5 rounded-lg bg-slate-950/70 border border-slate-800 flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1">
              <Database className="w-3 h-3 text-purple-400" /> RAM:
            </span>
            <span className="font-bold text-purple-300">{device.ram}</span>
          </div>

          <div className="p-1.5 rounded-lg bg-slate-950/70 border border-slate-800 flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1">
              <HardDrive className="w-3 h-3 text-blue-400" /> Disk:
            </span>
            <span className="font-bold text-blue-300">{device.storage}</span>
          </div>
        </div>

        <div className="flex items-center justify-between p-1.5 rounded-lg bg-slate-950/70 border border-slate-800">
          <span className="text-slate-400 flex items-center gap-1">
            <Laptop className="w-3 h-3 text-emerald-400" /> OS:
          </span>
          <span className="text-slate-300 font-semibold">{device.os}</span>
        </div>

        <div className="flex items-center justify-between pt-1 border-t border-slate-800 text-[10px] text-slate-400">
          <span className="flex items-center gap-1 text-emerald-400">
            <ShieldCheck className="w-3 h-3" /> {device.security}
          </span>
          <span className="text-cyan-400/80">Click card to pin</span>
        </div>
      </div>
    </div>
  );
};

interface SwitchHoverCardProps {
  lab: LabItem;
}

export const SwitchHoverCard: React.FC<SwitchHoverCardProps> = ({ lab }) => {
  return (
    <div className="w-80 rounded-2xl bg-slate-900/95 backdrop-blur-md border border-cyan-500/40 shadow-[0_10px_35px_rgba(0,0,0,0.8),0_0_25px_rgba(6,182,212,0.25)] p-4 text-xs font-mono text-slate-200 pointer-events-none animate-fadeIn z-50">
      <div className="flex items-start justify-between border-b border-slate-800 pb-2.5 mb-2.5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.3)]">
            <Server className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-white text-sm">{lab.switch_name}</div>
            <div className="text-[10px] text-cyan-400">{lab.switch_model}</div>
          </div>
        </div>

        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
          ACTIVE
        </span>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between p-1.5 rounded-lg bg-slate-950/70 border border-slate-800">
          <span className="text-slate-400">Port Capacity:</span>
          <span className="font-bold text-white">{lab.switch_ports} Fast Ethernet Ports</span>
        </div>

        <div className="flex items-center justify-between p-1.5 rounded-lg bg-slate-950/70 border border-slate-800">
          <span className="text-slate-400">Port Speed:</span>
          <span className="font-bold text-cyan-400">{lab.switch_speed}</span>
        </div>

        <div className="flex items-center justify-between p-1.5 rounded-lg bg-slate-950/70 border border-slate-800">
          <span className="text-slate-400">Active Workstations:</span>
          <span className="font-bold text-emerald-400">
            {lab.pc_count} / {lab.switch_ports} Ports In Use
          </span>
        </div>

        <div className="flex items-center justify-between p-1.5 rounded-lg bg-slate-950/70 border border-slate-800">
          <span className="text-slate-400">Switch IP / MAC:</span>
          <span className="font-bold text-slate-300 text-[11px]">
            {lab.switch_ip || 'Unmanaged'} • {lab.switch_mac || 'Auto'}
          </span>
        </div>

        <div className="flex items-center justify-between pt-1 border-t border-slate-800 text-[10px] text-slate-400">
          <span className="flex items-center gap-1 text-cyan-400">
            <Radio className="w-3 h-3" /> Auto-MDIX & Full Duplex
          </span>
          <span className="text-cyan-400/80">Click to view faceplate</span>
        </div>
      </div>
    </div>
  );
};
