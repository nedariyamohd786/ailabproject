import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import type { LabItem, LabDevice } from '../types';
import { DeviceModal } from './DeviceModal';
import { SwitchModal } from './SwitchModal';
import {
  ArrowLeft,
  Cpu,
  Database,
  HardDrive,
  Network,
  ShieldCheck,
  Scan,
  CheckCircle2,
  PlusCircle,
  ChevronDown,
  ShieldAlert,
  Wifi,
  X,
} from 'lucide-react';

/* ─────────────────────────────────────────────
   Types
───────────────────────────────────────────── */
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

interface Pt { x: number; y: number }
interface CableSegment {
  path: string; // SVG path d attribute
  online: boolean;
  id: string;
  speed: number; // animation duration multiplier
}

/* ─────────────────────────────────────────────
   Hover Tooltip (mouse-tracked, portal-rendered)
───────────────────────────────────────────── */
function DeviceTooltip({ device, labName, mx, my }: {
  device: LabDevice; labName: string; mx: number; my: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({
    position: 'fixed', left: mx, top: my - 12, transform: 'translate(-50%, -100%)',
    zIndex: 9999, pointerEvents: 'none',
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    let left = mx - w / 2;
    let top = my - h - 16;
    if (left < 8) left = 8;
    if (left + w > window.innerWidth - 8) left = window.innerWidth - w - 8;
    if (top < 8) top = my + 20; // show below if no room above
    setStyle({ position: 'fixed', left, top, zIndex: 9999, pointerEvents: 'none' });
  }, [mx, my]);

  const isOnline = device.is_online === 1;

  return createPortal(
    <div ref={ref} style={style}
      className="w-72 rounded-2xl bg-slate-900/98 backdrop-blur border border-cyan-500/40
                 shadow-[0_8px_40px_rgba(0,0,0,0.9),0_0_20px_rgba(6,182,212,0.15)]
                 p-4 text-xs font-mono text-slate-200 animate-fadeIn"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-800">
        <div className="flex items-center gap-2">
          {/* PC SVG icon */}
          <div className={`w-8 h-8 rounded-lg border flex items-center justify-center ${
            isOnline ? 'bg-emerald-500/15 border-emerald-500/40' : 'bg-red-500/10 border-red-500/30'
          }`}>
            <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
              <rect x="2" y="3" width="20" height="14" rx="2"
                stroke={isOnline ? '#4ade80' : '#f87171'} strokeWidth="1.8" fill={isOnline ? 'rgba(74,222,128,0.08)' : 'rgba(248,113,113,0.08)'} />
              <path d="M8 21h8M12 17v4" stroke={isOnline ? '#4ade80' : '#f87171'} strokeWidth="1.8" strokeLinecap="round" />
              <rect x="5" y="6" width="14" height="8" rx="1"
                fill={isOnline ? 'rgba(74,222,128,0.15)' : 'rgba(248,113,113,0.1)'} />
            </svg>
          </div>
          <div>
            <div className="font-bold text-white text-sm">{device.name}</div>
            <div className="text-[10px] text-slate-400">
              {device.lab_id === 'lab-3' ? `${labName.split(':')[0]} • No Switch (Standalone)` : `${labName.split(':')[0]} • Port ${device.switch_port}`}
            </div>
          </div>
        </div>
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 ${
          isOnline ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                   : 'bg-red-500/15 text-red-300 border border-red-500/30'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
          {isOnline ? 'ONLINE' : 'OFFLINE'}
        </span>
      </div>

      {/* Audit Hardware Specs (Company, Processor, RAM, HDD/SSD, Monitor, Keyboard & Mouse) */}
      <div className="space-y-1.5">
        {[
          { icon: <Cpu className="w-3 h-3 text-amber-400" />, label: 'Brand', value: device.name.match(/\(([^)]+)\)/)?.[1] ?? 'Desktop', col: 'text-amber-300' },
          { icon: <Cpu className="w-3 h-3 text-sky-400" />, label: 'CPU', value: device.processor, col: 'text-slate-100' },
          { icon: <Database className="w-3 h-3 text-violet-400" />, label: 'RAM', value: device.ram, col: 'text-violet-300' },
          { icon: <HardDrive className="w-3 h-3 text-blue-400" />, label: 'Disk', value: device.storage, col: 'text-blue-300' },
          { icon: <ShieldCheck className="w-3 h-3 text-emerald-400" />, label: 'Disp', value: device.os, col: 'text-emerald-300' },
          { icon: <Network className="w-3 h-3 text-cyan-400" />, label: 'I/O', value: device.security, col: 'text-cyan-200' },
          { icon: <Network className="w-3 h-3 text-slate-400" />, label: 'IP', value: device.ip, col: 'text-slate-300' },
        ].map(({ icon, label, value, col }) => (
          <div key={label} className="flex items-center gap-2 px-2 py-1 rounded-lg bg-slate-950/60 border border-slate-800/80">
            {icon}
            <span className="text-slate-500 w-9 shrink-0">{label}</span>
            <span className={`font-bold truncate ${col}`} title={value}>{value}</span>
          </div>
        ))}
      </div>
    </div>,
    document.body,
  );
}

function getUplinkInfo(lab: LabItem): { label: string; sublabel: string; badge: string; targetLabId?: string } | null {
  if (lab.id === 'lab-1') {
    return {
      label: 'ISP Cable (GTPL-80Mbps Plan)',
      sublabel: 'WAN Uplink → Lab 1 Switch',
      badge: 'WAN / ISP Line',
    };
  }
  if (lab.id === 'lab-2') {
    return {
      label: 'From Lab 1 Switch',
      sublabel: 'Uplink Cable for Internet → Port 8',
      badge: 'Switch Uplink (Port 8)',
      targetLabId: 'lab-1',
    };
  }
  if (lab.id === 'lab-4') {
    return {
      label: 'Direct Cable From Router',
      sublabel: 'Direct Router Line → Lab 4 Switch',
      badge: 'Router Uplink',
    };
  }
  return null;
}

function SwitchTooltip({ lab, mx, my }: { lab: LabItem; mx: number; my: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({
    position: 'fixed', left: mx + 16, top: my - 40, zIndex: 9999, pointerEvents: 'none',
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    let left = mx + 20;
    let top = my - h / 2;
    if (left + w > window.innerWidth - 8) left = mx - w - 20;
    if (top < 8) top = 8;
    if (top + h > window.innerHeight - 8) top = window.innerHeight - h - 8;
    setStyle({ position: 'fixed', left, top, zIndex: 9999, pointerEvents: 'none' });
  }, [mx, my]);

  const uplink = getUplinkInfo(lab);

  return createPortal(
    <div ref={ref} style={style}
      className="w-72 rounded-2xl bg-slate-900/98 backdrop-blur border border-cyan-500/40
                 shadow-[0_8px_40px_rgba(0,0,0,0.9)] p-4 text-xs font-mono text-slate-200"
    >
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-800">
        <div className="w-7 h-7 rounded-lg bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center">
          <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4">
            <rect x="1" y="6" width="22" height="12" rx="2" stroke="#06b6d4" strokeWidth="1.8"
              fill="rgba(6,182,212,0.08)" />
            {[4,7,10,13,16,19].map(x => (
              <rect key={x} x={x} y="10" width="2" height="4" rx="0.5" fill="#06b6d4" opacity="0.7" />
            ))}
            <circle cx="20" cy="9" r="1" fill="#4ade80" />
          </svg>
        </div>
        <div>
          <div className="font-bold text-white">{lab.switch_name}</div>
          <div className="text-[10px] text-cyan-400">{lab.switch_model}</div>
        </div>
      </div>
      <div className="space-y-1.5">
        {[
          { label: 'Ports', value: `${lab.switch_ports} Fast Ethernet` },
          { label: 'Speed', value: lab.switch_speed },
          { label: 'Active', value: `${lab.pc_count} / ${lab.switch_ports} used` },
          { label: 'IP', value: lab.switch_ip ?? 'Unmanaged' },
          ...(uplink ? [{ label: 'Uplink', value: uplink.label }] : []),
        ].map(({ label, value }) => (
          <div key={label} className="flex items-center justify-between gap-2 px-2 py-1 rounded-lg bg-slate-950/60 border border-slate-800/80">
            <span className="text-slate-400 shrink-0">{label}</span>
            <span className="font-bold text-cyan-300 text-right truncate" title={value}>{value}</span>
          </div>
        ))}
      </div>
    </div>,
    document.body,
  );
}

/* ─────────────────────────────────────────────
   SVG Cable + Animated Data Packets
───────────────────────────────────────────── */
function CableLayer({ segments }: { segments: CableSegment[] }) {
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
      <defs>
        <filter id="cable-glow-green">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="cable-glow-red">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        {/* Packet gradients */}
        <radialGradient id="packet-green" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="40%" stopColor="#4ade80" />
          <stop offset="100%" stopColor="#4ade80" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="packet-green2" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#a7f3d0" />
          <stop offset="100%" stopColor="#4ade80" stopOpacity="0" />
        </radialGradient>
      </defs>

      {segments.map((seg) => {
        const color = seg.online ? '#4ade80' : '#ef4444';
        const glowId = seg.online ? 'cable-glow-green' : 'cable-glow-red';
        const pathId = `cable-path-${seg.id}`;
        return (
          <g key={seg.id}>
            {/* Define the path (invisible) */}
            <path id={pathId} d={seg.path} fill="none" />

            {/* Glow background */}
            <path d={seg.path} fill="none"
              stroke={color} strokeWidth={seg.online ? 6 : 4}
              strokeOpacity={seg.online ? 0.12 : 0.08}
              strokeLinecap="round"
            />
            {/* Main cable */}
            <path d={seg.path} fill="none"
              stroke={color} strokeWidth={seg.online ? 2.5 : 1.5}
              strokeOpacity={seg.online ? 0.9 : 0.4}
              strokeDasharray={seg.online ? 'none' : '5 6'}
              strokeLinecap="round"
              filter={seg.online ? `url(#${glowId})` : undefined}
            />

            {/* Animated data packet (online only) */}
            {seg.online && (
              <>
                {/* Leading packet */}
                <circle r="5" fill="url(#packet-green)" opacity="0.95">
                  <animateMotion dur={`${seg.speed}s`} repeatCount="indefinite">
                    <mpath href={`#${pathId}`} />
                  </animateMotion>
                </circle>
                {/* Trailing packet (offset) */}
                <circle r="3" fill="url(#packet-green2)" opacity="0.7">
                  <animateMotion dur={`${seg.speed}s`} repeatCount="indefinite" begin={`${seg.speed * 0.45}s`}>
                    <mpath href={`#${pathId}`} />
                  </animateMotion>
                </circle>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/* ─────────────────────────────────────────────
   Switch Node + Normal Uplink Cable
───────────────────────────────────────────── */
function SwitchNode({
  lab, nodeRef, onHover, onLeave, onClick, mx, my, isHovered, onSelectLab,
}: {
  lab: LabItem;
  nodeRef: (el: HTMLDivElement | null) => void;
  onHover: (mx: number, my: number) => void;
  onLeave: () => void;
  onClick: () => void;
  mx: number; my: number;
  isHovered: boolean;
  onSelectLab: (labId: string) => void;
}) {
  const uplink = getUplinkInfo(lab);
  const isLab2 = lab.id === 'lab-2';
  const isLab4 = lab.id === 'lab-4';
  const totalPorts = isLab2 ? 8 : isLab4 ? 12 : (lab.switch_ports || 24);
  const isTpLink = isLab2 || isLab4 || totalPorts === 8 || totalPorts === 12 || lab.switch_name?.includes('TP-Link') || lab.switch_model?.includes('TP-Link');

  return (
    <div className="flex items-center select-none">
      {/* ── Normal Uplink Cable attached to Switch (Left side) ── */}
      {uplink && (
        <div className="flex items-center">
          {/* Uplink Label Box */}
          <div
            onClick={() => uplink.targetLabId && onSelectLab(uplink.targetLabId)}
            title={uplink.targetLabId ? 'Click to open Lab 1 Topology' : uplink.label}
            className={`px-3 py-2 rounded-xl border-2 bg-slate-900/95 shadow-lg text-left max-w-[165px] transition-all ${
              uplink.targetLabId
                ? 'border-amber-400/70 hover:border-amber-300 cursor-pointer hover:scale-105 shadow-[0_0_16px_rgba(251,191,36,0.2)]'
                : 'border-cyan-400/70 shadow-[0_0_16px_rgba(6,182,212,0.2)]'
            }`}
          >
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className={`w-2 h-2 rounded-full shrink-0 ${
                uplink.targetLabId ? 'bg-amber-400' : 'bg-cyan-400'
              }`} />
              <span className={`text-[8px] font-extrabold uppercase tracking-wider ${
                uplink.targetLabId ? 'text-amber-400' : 'text-cyan-400'
              }`}>
                {uplink.badge}
              </span>
            </div>
            <div className="text-[11px] font-extrabold text-white leading-snug">
              {uplink.label}
            </div>
            <div className="text-[8px] text-slate-400 mt-0.5 leading-tight">
              {uplink.sublabel}
            </div>
          </div>

          {/* Physical Normal Cable Line connecting into Switch */}
          <div className="relative flex items-center w-12 sm:w-16">
            {/* Solid normal Ethernet/Fiber cable */}
            <div className={`w-full h-[3.5px] rounded-full ${
              uplink.targetLabId
                ? 'bg-amber-400/90 shadow-[0_0_6px_rgba(251,191,36,0.5)]'
                : 'bg-cyan-400/90 shadow-[0_0_6px_rgba(34,211,238,0.5)]'
            }`} />
            {/* Small cable tag in the middle */}
            <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[7px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">
              Uplink
            </span>
            {/* RJ45 plug into Switch left side */}
            <div className={`w-2.5 h-3.5 rounded-xs border border-slate-950 shrink-0 -ml-0.5 ${
              uplink.targetLabId ? 'bg-amber-400' : 'bg-cyan-400'
            }`} />
          </div>
        </div>
      )}

      {/* ── Switch Body Column ── */}
      <div className="flex flex-col items-center gap-1">
        <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Network Switch</div>

        <div
          ref={nodeRef}
          onClick={onClick}
          onMouseMove={(e) => onHover(e.clientX, e.clientY)}
          onMouseLeave={onLeave}
          className="relative cursor-pointer group"
          style={{ transition: 'transform 150ms' }}
        >
          {/* Main switch body */}
          <div className={`w-28 h-44 rounded-xl border-2 flex flex-col items-center justify-between py-3 px-2
              bg-gradient-to-b from-slate-800 via-slate-800 to-slate-900
              transition-all duration-200
              ${isHovered
                ? 'border-cyan-300 shadow-[0_0_30px_rgba(6,182,212,0.6),inset_0_0_20px_rgba(6,182,212,0.1)] scale-105'
                : 'border-cyan-500/60 shadow-[0_0_16px_rgba(6,182,212,0.3)]'
              }`}
          >
            {/* Top label bar */}
            <div className="w-full text-center">
              <div className="text-[8px] font-black text-cyan-300 tracking-widest uppercase">
                {isTpLink ? 'TP-LINK' : 'NETGEAR'}
              </div>
              <div className="text-[6.5px] text-slate-300 font-bold tracking-wider">
                {totalPorts === 8 ? 'TL-SF1008D (8-Port)' : totalPorts === 12 ? 'TL-SF1016D (12-Port)' : 'ProSAFE 24-Port'}
              </div>
            </div>

            {/* Status LED row */}
            <div className="flex gap-1.5 items-center">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_#4ade80]" title="Power LED" />
              <span className="w-2 h-2 rounded-full bg-amber-400" style={{ animationDelay: '0.3s' }} title="Activity LED" />
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_6px_#22d3ee]" style={{ animationDelay: '0.6s' }} title="LAN Status" />
            </div>

            {/* Port grid */}
            {totalPorts === 8 ? (
              /* 8 Ports: 2 rows of 4 ports with clear port numbers and Port 1 Uplink */
              <div className="space-y-1.5 w-full px-1">
                {[0, 1].map((row) => (
                  <div key={row} className="flex gap-1.5 justify-center">
                    {[0, 1, 2, 3].map((col) => {
                      const portNum = row * 4 + col + 1; // 1 to 8
                      if (portNum === 1) {
                        return (
                          <div
                            key={col}
                            title="Port 8: Internet Uplink Cable from Lab 1 Switch"
                            className="w-5 h-5 rounded-md border-2 border-amber-400 bg-amber-500/30 flex flex-col items-center justify-center shadow-[0_0_8px_#fbbf24]"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-pulse" />
                            <span className="text-[6.5px] font-black text-amber-200 leading-none mt-0.5">8▲</span>
                          </div>
                        );
                      }
                      const dev = lab.devices.find((d) => d.switch_port === portNum);
                      const isConnected = !!dev;
                      const isOnline = dev?.is_online === 1;
                      return (
                        <div
                          key={col}
                          title={dev ? `Port ${portNum}: ${dev.name} (${dev.ip})` : `Port ${portNum}: Empty`}
                          className={`w-5 h-5 rounded-md border-2 flex flex-col items-center justify-center transition-all ${
                            isConnected && isOnline
                              ? 'border-emerald-400 bg-emerald-500/40 shadow-[0_0_8px_#4ade80]'
                              : isConnected
                              ? 'border-red-500/80 bg-red-500/20 shadow-[0_0_6px_rgba(239,68,68,0.4)]'
                              : 'border-slate-700 bg-slate-900/80'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isConnected && isOnline ? 'bg-emerald-300' : isConnected ? 'bg-red-400' : 'bg-slate-600'}`} />
                          <span className="text-[6.5px] font-bold text-slate-300 leading-none mt-0.5">{portNum}</span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            ) : totalPorts === 12 ? (
              /* 12 Ports: 2 rows of 6 ports. Ports 1 to 8 connected to PC 1-8 */
              <div className="space-y-1">
                {[0, 1].map((row) => (
                  <div key={row} className="flex gap-1 justify-center">
                    {[0, 1, 2, 3, 4, 5].map((col) => {
                      const portNum = row * 6 + col + 1; // 1 to 12
                      const dev = lab.devices.find((d) => d.switch_port === portNum);
                      const isConnected = !!dev;
                      const isOnline = dev?.is_online === 1;
                      return (
                        <div
                          key={col}
                          title={dev ? `Port ${portNum}: ${dev.name}` : `Port ${portNum}: Empty`}
                          className={`w-3.5 h-3.5 rounded-sm border transition-colors flex items-center justify-center ${
                            isConnected && isOnline
                              ? 'bg-emerald-500/50 border-emerald-400 shadow-[0_0_4px_#4ade80]'
                              : isConnected
                              ? 'bg-red-500/30 border-red-500/60'
                              : 'bg-slate-900/80 border-slate-700'
                          }`}
                        >
                          <span className="text-[5.5px] font-mono font-bold text-slate-300">{portNum}</span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            ) : (
              /* 24 Ports: 4 rows of 6 ports */
              <div className="space-y-1">
                {[0, 1, 2, 3].map((row) => (
                  <div key={row} className="flex gap-1 justify-center">
                    {[0, 1, 2, 3, 4, 5].map((col) => {
                      const portIdx = row * 6 + col;
                      const isActive = portIdx < lab.pc_count;
                      const device = lab.devices[portIdx];
                      const isOnline = device?.is_online === 1;
                      return (
                        <div
                          key={col}
                          title={`Port ${portIdx + 1}`}
                          className={`w-3.5 h-3 rounded-sm border transition-colors ${
                            isActive && isOnline
                              ? 'bg-emerald-500/50 border-emerald-400 shadow-[0_0_4px_#4ade80]'
                              : isActive
                              ? 'bg-red-500/30 border-red-500/60'
                              : 'bg-slate-900/80 border-slate-700'
                          }`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            )}

            {/* Bottom model text */}
            <div className="text-center">
              <div className="text-[6px] text-slate-400 font-mono">
                {totalPorts === 8 ? 'Port 1 Uplink • Ports 2-8 PCs' : '100Mbps Fast Eth'}
              </div>
              <div className="text-[7px] font-bold text-cyan-400/80">{lab.switch_speed}</div>
            </div>
          </div>

          {/* Connection points on right (top & bottom of ring) */}
          <div className="absolute right-[-6px] top-[30%] -translate-y-1/2 w-3 h-3 rounded-full bg-cyan-400 border-2 border-slate-950 shadow-[0_0_8px_#22d3ee]" />
          <div className="absolute right-[-6px] top-[70%] -translate-y-1/2 w-3 h-3 rounded-full bg-cyan-400 border-2 border-slate-950 shadow-[0_0_8px_#22d3ee]" />
        </div>

        <div className="text-[9px] font-bold text-cyan-400 mt-1 text-center max-w-[120px] leading-tight">{lab.switch_name}</div>
        <div className="text-[8px] text-slate-500">{lab.online_count}/{lab.pc_count} active</div>

        {isHovered && <SwitchTooltip lab={lab} mx={mx} my={my} />}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   PC Node
───────────────────────────────────────────── */
function PcNode({
  device, labName, nodeRef, onClickDevice, hidePortDot = false,
}: {
  device: LabDevice;
  labName: string;
  nodeRef: (el: HTMLDivElement | null) => void;
  onClickDevice: (d: LabDevice) => void;
  hidePortDot?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const [mPos, setMPos] = useState({ x: 0, y: 0 });
  const isOnline = device.is_online === 1;

  return (
    <div className="flex flex-col items-center gap-1.5 select-none">
      <div
        ref={nodeRef}
        onClick={() => onClickDevice(device)}
        onMouseMove={(e) => { setMPos({ x: e.clientX, y: e.clientY }); setHovered(true); }}
        onMouseLeave={() => setHovered(false)}
        className="relative cursor-pointer group"
      >
        {/* Monitor body */}
        <div className={`w-16 h-12 rounded-xl border-2 flex items-center justify-center relative
            transition-all duration-200 group-hover:scale-110
            ${isOnline
              ? 'bg-emerald-950/60 border-emerald-400 shadow-[0_0_16px_rgba(74,222,128,0.5)]'
              : 'bg-red-950/40 border-red-500/70 shadow-[0_0_10px_rgba(239,68,68,0.3)]'
            }`}
        >
          {/* Screen face */}
          <div className={`w-11 h-7 rounded-lg flex items-center justify-center
              ${isOnline ? 'bg-emerald-950/80 border border-emerald-500/30' : 'bg-red-950/60 border border-red-500/20'}`}
          >
            <svg viewBox="0 0 32 20" fill="none" className="w-8 h-5">
              {/* Scan lines for online, X for offline */}
              {isOnline ? (
                <>
                  <line x1="4" y1="6" x2="28" y2="6" stroke="#4ade80" strokeWidth="1.2" strokeOpacity="0.5" />
                  <line x1="4" y1="10" x2="22" y2="10" stroke="#4ade80" strokeWidth="1.2" strokeOpacity="0.7" />
                  <line x1="4" y1="14" x2="26" y2="14" stroke="#4ade80" strokeWidth="1.2" strokeOpacity="0.4" />
                  <circle cx="26" cy="10" r="2.5" fill="#4ade80" opacity="0.8">
                    <animate attributeName="opacity" values="0.8;0.2;0.8" dur="1.8s" repeatCount="indefinite" />
                  </circle>
                </>
              ) : (
                <>
                  <line x1="8" y1="4" x2="24" y2="16" stroke="#f87171" strokeWidth="1.5" strokeOpacity="0.7" />
                  <line x1="24" y1="4" x2="8" y2="16" stroke="#f87171" strokeWidth="1.5" strokeOpacity="0.7" />
                </>
              )}
            </svg>
          </div>

          {/* Status LED dot top-right */}
          <span className={`absolute -top-1.5 -right-1.5 w-3 h-3 rounded-full border-2 border-slate-950
              ${isOnline ? 'bg-emerald-400 shadow-[0_0_8px_#4ade80]' : 'bg-red-500'}`}
          >
            {isOnline && <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-40" />}
          </span>
        </div>

        {/* Stand */}
        <div className="flex flex-col items-center">
          <div className={`w-1 h-2 ${isOnline ? 'bg-emerald-600' : 'bg-red-700/50'}`} />
          <div className={`w-8 h-1 rounded-full ${isOnline ? 'bg-emerald-700/60' : 'bg-red-800/40'}`} />
        </div>

        {/* Port connection dot (left side) */}
        {!hidePortDot && (
          <div className={`absolute left-[-5px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full border-2 border-slate-950
              ${isOnline ? 'bg-emerald-400 shadow-[0_0_6px_#4ade80]' : 'bg-red-500/70'}`}
          />
        )}
      </div>

      {/* Label */}
      <span className={`text-[11px] font-bold font-mono ${isOnline ? 'text-emerald-300' : 'text-red-400'}`}>
        {device.name ? device.name.split(' ')[0] : `PC-${device.switch_port}`}
      </span>
      <span className="text-[9px] text-slate-500 font-mono">
        {device.lab_id === 'lab-3' ? 'OFFLINE' : (device.ip.split('.').slice(-1)[0] !== '0' ? device.ip : '—')}
      </span>

      {/* Hover tooltip */}
      {hovered && <DeviceTooltip device={device} labName={labName} mx={mPos.x} my={mPos.y} />}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Add Device Modal
───────────────────────────────────────────── */
function AddDeviceModal({ labId, onClose }: { labId: string; onClose: () => void }) {
  const [dtype, setDtype] = useState<'pc' | 'switch'>('pc');
  const [form, setForm] = useState({ name: '', ip: '', mac: '', port: '', processor: '', ram: '', storage: '', os: '', notes: '' });
  const f = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }));

  return createPortal(
    <div className="fixed inset-0 z-[900] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl p-6 font-mono text-sm text-slate-200 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <div className="text-[10px] text-cyan-400 uppercase tracking-widest font-bold mb-0.5">Lab {labId}</div>
            <h3 className="text-base font-extrabold text-white">Register New Device</h3>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Type selector */}
        <div className="flex gap-2">
          {([['pc', '🖥 PC / Workstation'], ['switch', '🔌 Network Switch']] as const).map(([t, label]) => (
            <button key={t} onClick={() => setDtype(t)}
              className={`flex-1 py-2.5 rounded-xl font-bold text-xs border transition-all ${
                dtype === t ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                            : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-500'
              }`}
            >{label}</button>
          ))}
        </div>

        {/* Fields */}
        <div className="grid grid-cols-2 gap-3">
          {([
            ['name', 'Device Name', dtype === 'pc' ? 'PC-12' : 'SW-02'],
            ['ip', 'IP Address', '192.168.1.x'],
            ['mac', 'MAC Address', 'AA:BB:CC:DD:EE:FF'],
            ['port', dtype === 'pc' ? 'Switch Port #' : 'Total Ports', dtype === 'pc' ? '12' : '24'],
            ...(dtype === 'pc' ? [
              ['processor', 'CPU / Processor', 'Intel Core i5-10th Gen'],
              ['ram', 'RAM', '8 GB DDR4'],
              ['storage', 'Storage', '500 GB HDD'],
              ['os', 'Operating System', 'Windows 10 Pro'],
            ] : []),
          ] as [keyof typeof form, string, string][]).map(([key, label, ph]) => (
            <div key={key} className={key === 'processor' || key === 'os' ? 'col-span-2' : ''}>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">{label}</label>
              <input value={form[key]} onChange={f(key)} placeholder={ph}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 focus:border-cyan-500 outline-none text-white text-xs placeholder-slate-600 transition-colors"
              />
            </div>
          ))}
          <div className="col-span-2">
            <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Notes</label>
            <textarea value={form.notes} onChange={f('notes')} rows={2} placeholder="Optional notes..."
              className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 focus:border-cyan-500 outline-none text-white text-xs placeholder-slate-600 transition-colors resize-none"
            />
          </div>
        </div>

        <div className="flex gap-2 pt-1">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-white text-xs transition-colors">Cancel</button>
          <button
            onClick={() => { alert(`"${form.name}" registered (backend integration pending)`); onClose(); }}
            className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)]"
          >＋ Register Device</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/* ─────────────────────────────────────────────
   Main Component
───────────────────────────────────────────── */
export const HorizontalLabTopology: React.FC<Props> = ({
  lab, allLabs, onSelectLab, onBack, onScanSubnet, onSetAllOnline, isScanning, onOpenManualModal,
}) => {
  const [selectedDevice, setSelectedDevice] = useState<LabDevice | null>(null);
  const [isSwitchModalOpen, setIsSwitchModalOpen] = useState(false);
  const [showAddDevice, setShowAddDevice] = useState(false);
  const [showLabDropdown, setShowLabDropdown] = useState(false);
  const [switchHovered, setSwitchHovered] = useState(false);
  const [switchMouse, setSwitchMouse] = useState({ x: 0, y: 0 });

  const containerRef = useRef<HTMLDivElement>(null);
  const switchElRef = useRef<HTMLDivElement | null>(null);
  const pcElRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [segments, setSegments] = useState<CableSegment[]>([]);

  const devices = lab.devices;
  const isNoSwitchLab = lab.id === 'lab-3' || lab.is_offline;

  // Divide into top row, right bridge, bottom chain (clockwise: top L→R, bridge R, bottom R→L)
  const topCount = Math.max(1, Math.ceil((devices.length - 1) / 2));
  const topRow    = devices.slice(0, topCount);
  const rightBridge = devices[topCount] ?? null;
  const bottomChain = devices.slice(topCount + 1); // [PC-7, PC-8, PC-9, PC-10, PC-11] clockwise

  // For Lab 3 (8 standalone PCs, no switch): 4 PCs top row, 4 PCs bottom row
  const standaloneTopRow = devices.slice(0, 4);
  const standaloneBottomRow = devices.slice(4, 8);

  // Clockwise chain order: top[0..n] → rightBridge → bottomChain[0..m]
  const orderedDevices = [
    ...topRow,
    ...(rightBridge ? [rightBridge] : []),
    ...bottomChain,
  ];

  const getCenter = useCallback((el: HTMLElement | null, cRect: DOMRect): Pt | null => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left - cRect.left + r.width / 2, y: r.top - cRect.top + r.height / 2 };
  }, []);

  const computeLines = useCallback(() => {
    if (isNoSwitchLab) {
      setSegments([]);
      return;
    }
    const cRef = containerRef.current;
    const swEl = switchElRef.current;
    if (!cRef || !swEl) return;
    const cRect = cRef.getBoundingClientRect();
    const swRect = swEl.getBoundingClientRect();
    // Switch top-right & bottom-right anchor points
    const swTop: Pt = { x: swRect.right - cRect.left - 4, y: swRect.top - cRect.top + swRect.height * 0.3 };
    const swBot: Pt = { x: swRect.right - cRect.left - 4, y: swRect.top - cRect.top + swRect.height * 0.7 };

    const pts: Pt[] = orderedDevices.map((_, i) => {
      const el = pcElRefs.current[i];
      return getCenter(el, cRect) ?? swTop;
    });

    const newSegs: CableSegment[] = [];

    // Switch → first PC (top-left)
    if (pts.length > 0) {
      const d0 = orderedDevices[0];
      newSegs.push({
        id: 'sw-0',
        path: `M ${swTop.x} ${swTop.y} L ${pts[0].x} ${pts[0].y}`,
        online: d0.is_online === 1,
        speed: 1.8,
      });
    }

    // PC → PC chain along top row (left to right)
    for (let i = 0; i < topRow.length - 1; i++) {
      const online = orderedDevices[i].is_online === 1 && orderedDevices[i + 1].is_online === 1;
      newSegs.push({
        id: `top-${i}`,
        path: `M ${pts[i].x} ${pts[i].y} L ${pts[i + 1].x} ${pts[i + 1].y}`,
        online,
        speed: 1.4 + i * 0.1,
      });
    }

    // Top-last → right bridge
    if (rightBridge && pts.length > topRow.length) {
      const iLast = topRow.length - 1;
      const iBridge = topRow.length;
      const online = orderedDevices[iLast].is_online === 1 && rightBridge.is_online === 1;
      newSegs.push({
        id: 'top-bridge',
        path: `M ${pts[iLast].x} ${pts[iLast].y} L ${pts[iBridge].x} ${pts[iBridge].y}`,
        online,
        speed: 1.6,
      });
    }

    // Right bridge → first bottom PC (bottom-right)
    const bridgeIdx = rightBridge ? topRow.length : -1;
    if (bridgeIdx >= 0 && bottomChain.length > 0) {
      const bStart = bridgeIdx + 1;
      const online = (rightBridge?.is_online === 1) && (orderedDevices[bStart]?.is_online === 1);
      if (pts[bStart]) {
        newSegs.push({
          id: 'bridge-bot',
          path: `M ${pts[bridgeIdx].x} ${pts[bridgeIdx].y} L ${pts[bStart].x} ${pts[bStart].y}`,
          online,
          speed: 1.5,
        });
      }
    }

    // PC → PC along bottom row (right to left)
    const bottomStartIdx = (rightBridge ? topRow.length + 1 : topRow.length);
    for (let i = bottomStartIdx; i < pts.length - 1; i++) {
      const online = orderedDevices[i].is_online === 1 && orderedDevices[i + 1].is_online === 1;
      newSegs.push({
        id: `bot-${i}`,
        path: `M ${pts[i].x} ${pts[i].y} L ${pts[i + 1].x} ${pts[i + 1].y}`,
        online,
        speed: 1.3 + (i - bottomStartIdx) * 0.12,
      });
    }

    // Last bottom PC (bottom-left) → switch (close the loop)
    if (pts.length > 1) {
      const lastIdx = pts.length - 1;
      const online = orderedDevices[lastIdx].is_online === 1;
      newSegs.push({
        id: 'bot-sw',
        path: `M ${pts[lastIdx].x} ${pts[lastIdx].y} L ${swBot.x} ${swBot.y}`,
        online,
        speed: 1.9,
      });
    }

    setSegments(newSegs);
  }, [isNoSwitchLab, orderedDevices, topRow.length, rightBridge, bottomChain.length, getCenter]);

  useEffect(() => {
    const t = setTimeout(computeLines, 80);
    window.addEventListener('resize', computeLines);
    return () => { clearTimeout(t); window.removeEventListener('resize', computeLines); };
  }, [computeLines, lab]);

  // lab display name short
  const labShort = lab.name.split(':')[0].trim();

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-mono text-slate-100">

      {/* ── TOP BAR ── */}
      <div className="sticky top-0 z-30 px-5 py-2.5 border-b border-slate-800 bg-slate-950/95 backdrop-blur
                      flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700
                       text-cyan-400 hover:border-cyan-500/60 text-xs transition-all group"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            Network Map
          </button>

          {/* Lab selector */}
          <div className="relative">
            <button onClick={() => setShowLabDropdown(p => !p)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700
                         text-slate-200 hover:border-slate-600 text-xs transition-all"
            >
              Switch Lab <ChevronDown className={`w-3 h-3 transition-transform ${showLabDropdown ? 'rotate-180' : ''}`} />
            </button>
            {showLabDropdown && (
              <div className="absolute top-full left-0 mt-1.5 bg-slate-900 border border-slate-700 rounded-xl
                              shadow-2xl overflow-hidden z-50 min-w-[200px]">
                {allLabs.map(l => (
                  <button key={l.id} onClick={() => { onSelectLab(l.id); setShowLabDropdown(false); }}
                    className={`w-full text-left px-4 py-2.5 text-xs hover:bg-slate-800 flex items-center justify-between gap-3 ${
                      lab.id === l.id ? 'text-cyan-400 font-bold bg-cyan-500/10' : 'text-slate-300'
                    }`}
                  >
                    <span>{l.name.split(':')[0]}</span>
                    <span className="text-slate-500 text-[9px]">{l.pc_count} PCs • {l.online_count} online</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Centre title */}
        <div className="text-center hidden sm:block">
          <div className="text-[9px] text-slate-500 uppercase tracking-widest">Topology View</div>
          <h2 className="text-sm font-extrabold text-white">
            {isNoSwitchLab ? `${labShort} — Standalone Offline Lab (No Internet — Will Be In Future)` : `${labShort} — Network Topology`}
          </h2>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {!isNoSwitchLab && (
            <>
              <button onClick={onScanSubnet} disabled={isScanning}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs disabled:opacity-50 transition-all"
              >
                <Scan className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
                {isScanning ? 'Scanning...' : 'Scan'}
              </button>
              <button onClick={onSetAllOnline}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/30 text-xs transition-all"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />All Online
              </button>
            </>
          )}
          {lab.is_offline && onOpenManualModal && (
            <button onClick={() => onOpenManualModal(lab.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20 text-xs"
            >
              <PlusCircle className="w-3.5 h-3.5" />Manual Specs
            </button>
          )}
          <button onClick={() => setShowAddDevice(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-600 text-slate-200 hover:border-cyan-500/50 hover:text-cyan-300 text-xs transition-all"
          >
            <PlusCircle className="w-3.5 h-3.5 text-cyan-400" />Add Device
          </button>
        </div>
      </div>

      {/* ── INFO STRIP ── */}
      <div className="px-5 py-2 bg-slate-900/50 border-b border-slate-800/60 flex flex-wrap items-center gap-3 text-xs">
        {isNoSwitchLab
          ? <span className="flex items-center gap-1 text-red-400 font-bold"><ShieldAlert className="w-3.5 h-3.5" />OFFLINE LAB (NO INTERNET — WILL BE IN FUTURE)</span>
          : <span className="flex items-center gap-1 text-emerald-400 font-bold"><Wifi className="w-3.5 h-3.5" />ACTIVE</span>
        }
        <span className="text-slate-600">•</span>
        <span className="text-slate-400">
          Status: <strong className={isNoSwitchLab ? 'text-amber-300' : 'text-cyan-300'}>
            {isNoSwitchLab ? 'No Internet — Will Be In Future' : lab.subnet}
          </strong>
        </span>
        <span className="text-slate-600">•</span>
        <span className="text-slate-400">
          Switch: <strong className="text-white">{isNoSwitchLab ? 'No Switch Installed' : lab.switch_model}</strong>
        </span>
        <span className="text-slate-600">•</span>
        <span className="text-emerald-300 font-bold">{lab.online_count} Online</span>
        <span className="text-red-400 font-bold">{lab.offline_count} Offline</span>
        <span className="ml-auto text-[10px] text-slate-600 italic">Hover any device for live details</span>
      </div>

      {/* ── TOPOLOGY CANVAS ── */}
      <div className="flex-1 p-4 sm:p-6">
        {/* Outer frame box */}
        <div className={`relative rounded-3xl border-2 bg-slate-950 overflow-hidden ${
          isNoSwitchLab
            ? 'border-red-500/35 shadow-[0_0_60px_rgba(0,0,0,0.85),inset_0_0_80px_rgba(239,68,68,0.05)]'
            : 'border-cyan-500/30 shadow-[0_0_60px_rgba(0,0,0,0.8),inset_0_0_80px_rgba(6,182,212,0.05)]'
        }`} style={{ minHeight: 580 }}>

          {/* Dot-grid background */}
          <div className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(#1e293b 1.2px, transparent 1.2px)',
              backgroundSize: '26px 26px', opacity: 0.6, zIndex: 0,
            }}
          />
          {/* Corner glow accents */}
          <div className="absolute top-0 left-0 w-64 h-64 bg-cyan-500/5 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-purple-500/5 blur-3xl pointer-events-none" />

          {/* Lab title watermark inside canvas */}
          <div className="absolute top-4 left-6 z-10 pointer-events-none">
            <div className={`text-xs font-extrabold uppercase tracking-widest ${isNoSwitchLab ? 'text-red-400/80' : 'text-cyan-400/70'}`}>{labShort}</div>
            <div className="text-[10px] text-slate-500 uppercase tracking-wider">
              {isNoSwitchLab ? '(offline lab • no switch)' : '(topology)'}
            </div>
          </div>

          {/* The actual layout container */}
          <div ref={containerRef} className="relative" style={{ minHeight: 580, zIndex: 2 }}>
            {isNoSwitchLab ? (
              /* ── LAB 3: 8 STANDALONE OFFLINE PCs (NO SWITCH, NO CABLES) ── */
              <div className="relative z-10 flex flex-col justify-between px-10 sm:px-20 py-14" style={{ minHeight: 580 }}>
                {/* TOP ROW: PC-1 to PC-4 */}
                <div className="flex items-center justify-around gap-6 flex-wrap">
                  {standaloneTopRow.map((dev) => (
                    <PcNode
                      key={dev.id}
                      device={dev}
                      labName={lab.name}
                      onClickDevice={setSelectedDevice}
                      nodeRef={() => {}}
                      hidePortDot
                    />
                  ))}
                </div>

                {/* CENTER NOTICE BANNER: NO SWITCH & NO INTERNET — WILL BE IN FUTURE */}
                <div className="my-6 mx-auto max-w-2xl w-full rounded-2xl border-2 border-dashed border-amber-500/50 bg-slate-900/90 px-6 py-5 text-center shadow-[0_0_40px_rgba(245,158,11,0.12)]">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/15 border border-red-500/40 text-red-300 text-[10px] font-extrabold uppercase tracking-widest mb-2">
                    <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
                    Offline Lab • No Switch Installed
                  </div>
                  <div className="text-lg sm:text-xl font-extrabold text-amber-300 tracking-wide uppercase">
                    No Internet — Will Be In Future
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    All {devices.length} PCs in {labShort} are standalone offline workstations (no network switch or cabling connected yet).
                  </div>
                </div>

                {/* BOTTOM ROW: PC-5 to PC-8 */}
                <div className="flex items-center justify-around gap-6 flex-wrap">
                  {standaloneBottomRow.map((dev) => (
                    <PcNode
                      key={dev.id}
                      device={dev}
                      labName={lab.name}
                      onClickDevice={setSelectedDevice}
                      nodeRef={() => {}}
                      hidePortDot
                    />
                  ))}
                </div>
              </div>
            ) : (
              /* ── LAB 1, 2, 4: SWITCH + PC-TO-PC RING TOPOLOGY ── */
              <>
                {/* SVG cables */}
                <CableLayer segments={segments} />

                {/* ── LAYOUT ── */}
                <div className="relative z-10 flex items-center px-8 sm:px-12 py-12" style={{ minHeight: 580 }}>

                  {/* SWITCH — left */}
                  <div className="shrink-0 mr-10 lg:mr-14">
                    <SwitchNode
                      lab={lab}
                      nodeRef={(el) => { switchElRef.current = el; }}
                      onHover={(mx, my) => { setSwitchMouse({ x: mx, y: my }); setSwitchHovered(true); }}
                      onLeave={() => setSwitchHovered(false)}
                      onClick={() => setIsSwitchModalOpen(true)}
                      mx={switchMouse.x}
                      my={switchMouse.y}
                      isHovered={switchHovered}
                      onSelectLab={onSelectLab}
                    />
                  </div>

                  {/* PC ZONE — right of switch */}
                  <div className="flex-1 flex flex-col justify-between" style={{ minHeight: 460 }}>

                    {/* TOP ROW (left to right: PC-1 .. PC-5) */}
                    <div className="flex items-end justify-between pr-12 sm:pr-20 gap-4">
                      {topRow.map((dev, i) => (
                        <PcNode
                          key={dev.id}
                          device={dev}
                          labName={lab.name}
                          onClickDevice={setSelectedDevice}
                          nodeRef={(el) => {
                            pcElRefs.current[i] = el;
                            setTimeout(computeLines, 40);
                          }}
                        />
                      ))}
                    </div>

                    {/* RIGHT BRIDGE PC (PC-6 on far right middle) */}
                    {rightBridge && (
                      <div className="flex justify-end pr-2">
                        <PcNode
                          device={rightBridge}
                          labName={lab.name}
                          onClickDevice={setSelectedDevice}
                          nodeRef={(el) => {
                            pcElRefs.current[topRow.length] = el;
                            setTimeout(computeLines, 40);
                          }}
                        />
                      </div>
                    )}

                    {/* BOTTOM ROW (clockwise right-to-left: PC-7 on right .. PC-11 on left) */}
                    <div className="flex flex-row-reverse items-start justify-between pr-12 sm:pr-20 gap-4">
                      {bottomChain.map((dev, i) => (
                        <PcNode
                          key={dev.id}
                          device={dev}
                          labName={lab.name}
                          onClickDevice={setSelectedDevice}
                          nodeRef={(el) => {
                            const idx = topRow.length + (rightBridge ? 1 : 0) + i;
                            pcElRefs.current[idx] = el;
                            setTimeout(computeLines, 40);
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Legend strip at bottom of canvas */}
          <div className="absolute bottom-3 right-5 flex items-center gap-5 text-[10px] font-mono text-slate-500 z-10">
            {isNoSwitchLab ? (
              <span className="flex items-center gap-1.5 text-amber-400/80 font-bold">
                <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
                8 Standalone Offline PCs • No Switch • No Internet (Will Be In Future)
              </span>
            ) : (
              <>
                <span className="flex items-center gap-1.5">
                  <span className="w-5 h-0.5 bg-emerald-400 shadow-[0_0_4px_#4ade80] inline-block rounded" />
                  Online cable
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-5 h-0.5 border-t-2 border-dashed border-red-500/60 inline-block" />
                  Offline / no link
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_#4ade80] inline-block" />
                  Packet flow
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── MODALS ── */}
      {selectedDevice && (
        <DeviceModal
          device={selectedDevice}
          onClose={() => setSelectedDevice(null)}
          onDeviceUpdated={(updated) => {
            setSelectedDevice(updated);
            const idx = lab.devices.findIndex((d) => d.id === updated.id);
            if (idx !== -1) {
              lab.devices[idx] = updated;
            }
          }}
        />
      )}
      {isSwitchModalOpen && (
        <SwitchModal lab={lab} devices={lab.devices}
          onClose={() => setIsSwitchModalOpen(false)}
          onSelectDevice={(d) => { setIsSwitchModalOpen(false); setSelectedDevice(d); }}
        />
      )}
      {showAddDevice && <AddDeviceModal labId={lab.id} onClose={() => setShowAddDevice(false)} />}
    </div>
  );
};
