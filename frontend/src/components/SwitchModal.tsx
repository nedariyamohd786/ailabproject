import React from 'react';
import type { LabItem, LabDevice } from '../types';
import { Network, X } from 'lucide-react';

interface Props {
  lab: LabItem;
  devices: LabDevice[];
  onClose: () => void;
  onSelectDevice: (device: LabDevice) => void;
}

export const SwitchModal: React.FC<Props> = ({
  lab,
  devices,
  onClose,
  onSelectDevice,
}) => {
  const isLab2 = lab.id === 'lab-2';
  const isLab4 = lab.id === 'lab-4';
  const totalPorts = isLab2 ? 8 : isLab4 ? 12 : (lab.switch_ports || 24);
  const connectedPortMap = new Map<number, LabDevice>();
  devices.forEach((d) => connectedPortMap.set(d.switch_port, d));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative space-y-5 text-slate-100">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Network className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-widest text-cyan-400 font-mono font-bold">
                Hardware Switch Telemetry
              </div>
              <h3 className="text-xl font-bold text-white tracking-tight">
                {lab.switch_name}
              </h3>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Model: <span className="text-slate-200">{lab.switch_model}</span>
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

        {/* Switch Specifications Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-slate-400">Port Capacity:</span>
            <div className="text-base font-bold text-white mt-1">{totalPorts} Ports</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-slate-400">Port Throughput:</span>
            <div className="text-base font-bold text-cyan-400 mt-1">{lab.switch_speed}</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-slate-400">Active Links:</span>
            <div className="text-base font-bold text-emerald-400 mt-1">
              {devices.length} / {totalPorts} Active
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-slate-400">Duplex / Media:</span>
            <div className="text-base font-bold text-slate-200 mt-1">Full Duplex (RJ45)</div>
          </div>
        </div>

        {/* Management IP & MAC */}
        <div className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <div>
            <span className="text-slate-400">Management IP: </span>
            <span className="font-bold text-cyan-300">{lab.switch_ip || 'Unmanaged L2'}</span>
          </div>
          <div>
            <span className="text-slate-400">Switch MAC: </span>
            <span className="font-bold text-slate-200">{lab.switch_mac || '28-C6-8E-45-12-XX'}</span>
          </div>
          <div>
            <span className="text-slate-400">Assigned Subnet: </span>
            <span className="font-bold text-emerald-400">{lab.subnet}</span>
          </div>
        </div>

        {/* Visual Front Panel Faceplate */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400 font-semibold uppercase tracking-wider">
              {totalPorts}-Port Front Panel Faceplate (Click active port to inspect PC)
            </span>
            <span className="text-emerald-400 text-[11px] flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Green = Connected Link
              {lab.id === 'lab-2' && (
                <span className="text-amber-400 flex items-center gap-1 ml-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                  Amber = Uplink (Port 8)
                </span>
              )}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="text-[10px] text-slate-400 font-mono tracking-wider flex justify-between">
              <span>{lab.switch_model || `${totalPorts}-Port Fast Ethernet Switch`}</span>
              <span>10/100 Mbps RJ-45</span>
            </div>

            {/* Top row */}
            <div className={`grid gap-1.5 text-center font-mono ${totalPorts === 8 ? 'grid-cols-4' : totalPorts === 12 ? 'grid-cols-6' : 'grid-cols-12'}`}>
              {Array.from({ length: totalPorts / 2 }, (_, idx) => {
                const portNum = idx * 2 + 1;
                const isLab2Uplink = lab.id === 'lab-2' && portNum === 8;
                const dev = connectedPortMap.get(portNum);
                const isConnected = !!dev || isLab2Uplink;

                if (isLab2Uplink) {
                  return (
                    <div
                      key={portNum}
                      title="Port 8: Uplink Cable from Lab 1 Switch (Core Internet Line)"
                      className="p-1.5 rounded flex flex-col items-center justify-center transition-all bg-amber-500/20 border border-amber-400/80 shadow-[0_0_8px_rgba(251,191,36,0.35)]"
                    >
                      <span className="w-2 h-2 rounded-full mb-1 bg-amber-400 animate-pulse" />
                      <span className="text-[10px] text-amber-300 font-bold">{portNum} (Uplink)</span>
                    </div>
                  );
                }

                return (
                  <button
                    key={portNum}
                    onClick={() => dev && onSelectDevice(dev)}
                    disabled={!isConnected}
                    title={dev ? `Port ${portNum}: ${dev.name} (${dev.ip})` : `Port ${portNum}: Empty`}
                    className={`p-1.5 rounded flex flex-col items-center justify-center transition-all ${
                      isConnected
                        ? 'bg-emerald-500/20 border border-emerald-500/50 hover:bg-emerald-500/40 cursor-pointer shadow-[0_0_8px_rgba(16,185,129,0.3)]'
                        : 'bg-slate-900 border border-slate-800 opacity-40 cursor-not-allowed'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full mb-1 ${isConnected ? 'bg-emerald-400' : 'bg-slate-700'}`} />
                    <span className="text-[10px] text-slate-300 font-bold">{portNum}</span>
                  </button>
                );
              })}
            </div>

            {/* Bottom row */}
            <div className={`grid gap-1.5 text-center font-mono ${totalPorts === 8 ? 'grid-cols-4' : totalPorts === 12 ? 'grid-cols-6' : 'grid-cols-12'}`}>
              {Array.from({ length: totalPorts / 2 }, (_, idx) => {
                const portNum = (idx + 1) * 2;
                const isLab2Uplink = lab.id === 'lab-2' && portNum === 8;
                const dev = connectedPortMap.get(portNum);
                const isConnected = !!dev || isLab2Uplink;

                if (isLab2Uplink) {
                  return (
                    <div
                      key={portNum}
                      title="Port 8: Uplink Cable from Lab 1 Switch (Core Internet Line)"
                      className="p-1.5 rounded flex flex-col items-center justify-center transition-all bg-amber-500/20 border border-amber-400/80 shadow-[0_0_8px_rgba(251,191,36,0.35)]"
                    >
                      <span className="w-2 h-2 rounded-full mb-1 bg-amber-400 animate-pulse" />
                      <span className="text-[10px] text-amber-300 font-bold">{portNum} (Uplink)</span>
                    </div>
                  );
                }

                return (
                  <button
                    key={portNum}
                    onClick={() => dev && onSelectDevice(dev)}
                    disabled={!isConnected}
                    title={dev ? `Port ${portNum}: ${dev.name} (${dev.ip})` : `Port ${portNum}: Empty`}
                    className={`p-1.5 rounded flex flex-col items-center justify-center transition-all ${
                      isConnected
                        ? 'bg-emerald-500/20 border border-emerald-500/50 hover:bg-emerald-500/40 cursor-pointer shadow-[0_0_8px_rgba(16,185,129,0.3)]'
                        : 'bg-slate-900 border border-slate-800 opacity-40 cursor-not-allowed'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full mb-1 ${isConnected ? 'bg-emerald-400' : 'bg-slate-700'}`} />
                    <span className="text-[10px] text-slate-300 font-bold">{portNum}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
};
