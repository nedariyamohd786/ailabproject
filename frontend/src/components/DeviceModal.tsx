import React from 'react';
import type { LabDevice } from '../types';
import {
  Laptop,
  Cpu,
  Database,
  HardDrive,
  ShieldCheck,
  Network,
  X,
  Info,
} from 'lucide-react';

interface Props {
  device: LabDevice | null;
  onClose: () => void;
}

export const DeviceModal: React.FC<Props> = ({ device, onClose }) => {
  if (!device) return null;

  const isOnline = device.is_online === 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-xl w-full p-6 shadow-2xl relative space-y-5 text-slate-100">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div
              className={`p-2.5 rounded-xl border ${
                isOnline
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              <Laptop className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase tracking-widest text-cyan-400 font-mono font-bold">
                  Workstation Hardware Profile
                </span>
                {device.is_host_machine === 1 && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-mono">
                    ACTIVE MONITOR HOST
                  </span>
                )}
              </div>
              <h3 className="text-xl font-bold text-white tracking-tight mt-0.5">
                {device.name}
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Port {device.switch_port} on Lab Switch • ID: {device.id}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Status & Connection Banner */}
        <div
          className={`p-3.5 rounded-xl border flex items-center justify-between text-xs font-mono ${
            isOnline
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-slate-950/60 border-slate-800 text-slate-400'
          }`}
        >
          <div className="flex items-center gap-2 font-semibold">
            {isOnline ? (
              <>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>ONLINE // Link Verified Active</span>
              </>
            ) : (
              <>
                <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
                <span>OFFLINE // Hardware Profile Cached & Preserved</span>
              </>
            )}
          </div>
          {device.last_seen && (
            <span className="text-[11px] text-slate-400">
              Last seen: {new Date(device.last_seen).toLocaleTimeString()}
            </span>
          )}
        </div>

        {/* Hardware Specifications Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
          {/* IP Address */}
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
            <div className="text-slate-400 flex items-center gap-1.5 font-medium">
              <Network className="w-3.5 h-3.5 text-cyan-400" />
              <span>IP Address:</span>
            </div>
            <div className="text-sm font-bold text-cyan-300 pl-5">{device.ip}</div>
          </div>

          {/* MAC Address */}
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
            <div className="text-slate-400 flex items-center gap-1.5 font-medium">
              <Network className="w-3.5 h-3.5 text-purple-400" />
              <span>Hardware MAC:</span>
            </div>
            <div className="text-sm font-bold text-slate-200 pl-5">{device.mac}</div>
          </div>

          {/* Processor */}
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
            <div className="text-slate-400 flex items-center gap-1.5 font-medium">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              <span>Processor:</span>
            </div>
            <div className="text-sm font-bold text-slate-200 pl-5 truncate" title={device.processor}>
              {device.processor}
            </div>
          </div>

          {/* RAM Size */}
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
            <div className="text-slate-400 flex items-center gap-1.5 font-medium">
              <Database className="w-3.5 h-3.5 text-purple-400" />
              <span>System RAM:</span>
            </div>
            <div className="text-sm font-bold text-purple-300 pl-5">{device.ram}</div>
          </div>

          {/* Storage SSD/HDD */}
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
            <div className="text-slate-400 flex items-center gap-1.5 font-medium">
              <HardDrive className="w-3.5 h-3.5 text-blue-400" />
              <span>Storage (SSD/HDD):</span>
            </div>
            <div className="text-sm font-bold text-blue-300 pl-5">{device.storage}</div>
          </div>

          {/* Operating System */}
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
            <div className="text-slate-400 flex items-center gap-1.5 font-medium">
              <Laptop className="w-3.5 h-3.5 text-emerald-400" />
              <span>Operating System:</span>
            </div>
            <div className="text-sm font-bold text-slate-200 pl-5">{device.os}</div>
          </div>
        </div>

        {/* Security & Endpoint Guard */}
        <div className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-800 flex items-center justify-between text-xs font-mono">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-slate-400">Endpoint Security:</span>
            <span className="font-semibold text-slate-200">{device.security}</span>
          </div>
          <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
            VERIFIED GUARD
          </span>
        </div>

        {device.notes && (
          <div className="p-3 rounded-lg bg-slate-950/30 border border-slate-800 text-[11px] text-slate-400 font-mono">
            <Info className="w-3.5 h-3.5 inline mr-1 text-cyan-400" />
            <span className="font-bold text-slate-300">Lab Notes:</span> {device.notes}
          </div>
        )}

        {/* Footer */}
        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors"
          >
            Close Profile
          </button>
        </div>
      </div>
    </div>
  );
};
