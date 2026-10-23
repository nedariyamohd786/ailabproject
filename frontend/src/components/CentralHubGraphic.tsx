import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import type { LabItem, ScanResult } from '../types';
import {
  Radio,
  Scan,
  CheckCircle2,
  PlusCircle,
  ArrowRight,
  Shield,
  Cpu,
  Wifi,
  Layers,
} from 'lucide-react';

interface Props {
  labs: LabItem[];
  onSelectLab: (labId: string) => void;
  onScanSubnet: () => void;
  onSetAllOnline: () => void;
  isScanning: boolean;
  scanResult: ScanResult | null;
  onOpenManualModal: (labId: string) => void;
  onNavigateToNetworkInfo?: () => void;
}

interface CableDef {
  id: string;
  path: string;
  color: string;
  label: string;
  sublabel?: string;
  labelX: number;
  labelY: number;
  isHighlighted?: boolean;
  speed: number;
  strokeWidth?: number;
}

/* ─────────────────────────────────────────────────────────────
   Realistic Device Icons (Clean, Uncluttered, Instantly Recognizable)
───────────────────────────────────────────────────────────── */

/** ZTE Gateway Router Icon */
function ZteRouterGraphic({ isHovered }: { isHovered: boolean }) {
  return (
    <div className={`relative flex flex-col items-center transition-all duration-200 ${isHovered ? 'scale-110' : ''}`}>
      {/* Dual Antennas */}
      <div className="flex justify-between w-20 px-2 -mb-1">
        {/* Left antenna */}
        <div className="flex flex-col items-center origin-bottom -rotate-12">
          <div className="w-1.5 h-7 rounded-t-full bg-gradient-to-t from-slate-600 to-cyan-400 shadow-[0_0_8px_#22d3ee]" />
          <div className="w-2.5 h-2 rounded-xs bg-slate-700" />
        </div>
        {/* Right antenna */}
        <div className="flex flex-col items-center origin-bottom rotate-12">
          <div className="w-1.5 h-7 rounded-t-full bg-gradient-to-t from-slate-600 to-cyan-400 shadow-[0_0_8px_#22d3ee]" />
          <div className="w-2.5 h-2 rounded-xs bg-slate-700" />
        </div>
      </div>

      {/* Router Main Chassis */}
      <div
        className={`w-28 h-12 rounded-xl border-2 flex flex-col justify-between p-2 relative
          bg-gradient-to-b from-slate-800 via-slate-850 to-slate-900 transition-all duration-200
          ${isHovered
            ? 'border-cyan-300 shadow-[0_0_28px_rgba(6,182,212,0.5),inset_0_0_14px_rgba(6,182,212,0.15)]'
            : 'border-cyan-500/70 shadow-[0_0_16px_rgba(6,182,212,0.25)]'
          }`}
      >
        {/* Top Vent & Logo */}
        <div className="flex items-center justify-between px-1">
          <span className="text-[7px] font-black tracking-widest text-cyan-400 uppercase">ZTE</span>
          <div className="flex gap-0.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className="w-2.5 h-0.5 bg-slate-700 rounded-full" />
            ))}
          </div>
          <span className="text-[6px] text-slate-500 font-bold">F670L</span>
        </div>

        {/* Front LED Row */}
        <div className="flex items-center justify-between px-1 pt-1 border-t border-slate-700/60">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_#4ade80]" title="Power" />
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_6px_#22d3ee]" title="WAN" />
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" title="Wi-Fi 5G" />
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" title="LAN Active" />
          </div>
          <span className="text-[6px] text-cyan-300 font-bold uppercase tracking-wider">Gigabit</span>
        </div>
      </div>
    </div>
  );
}

/** HP LaserJet Printer Icon */
function HpPrinterGraphic({ isHovered }: { isHovered: boolean }) {
  return (
    <div className={`relative flex flex-col items-center transition-all duration-200 ${isHovered ? 'scale-110' : ''}`}>
      {/* Top Paper Output Sheet */}
      <div className="w-14 h-3 bg-white/90 rounded-t-xs border border-slate-400 mx-auto -mb-1 shadow-sm flex items-center justify-center">
        <span className="w-10 h-0.5 bg-slate-300 rounded" />
      </div>

      {/* Printer Chassis */}
      <div
        className={`w-24 h-14 rounded-xl border-2 flex flex-col justify-between p-2 relative
          bg-gradient-to-b from-slate-800 via-slate-850 to-slate-900 transition-all duration-200
          ${isHovered
            ? 'border-sky-300 shadow-[0_0_28px_rgba(56,189,248,0.5),inset_0_0_14px_rgba(56,189,248,0.15)]'
            : 'border-sky-500/70 shadow-[0_0_16px_rgba(56,189,248,0.25)]'
          }`}
      >
        {/* Scanner Lid / Brand */}
        <div className="flex items-center justify-between px-1">
          <div className="w-4 h-4 rounded-full bg-sky-500/20 border border-sky-400/50 flex items-center justify-center">
            <span className="text-[7px] font-black text-sky-300">hp</span>
          </div>
          <span className="text-[7px] font-extrabold text-slate-300 tracking-wider">LaserJet Pro</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_#4ade80]" />
        </div>

        {/* Paper Output Slot */}
        <div className="w-full h-2 rounded bg-slate-950/80 border border-slate-700/80 flex items-center px-1">
          <div className="w-8 h-0.5 bg-sky-400/70 rounded-full" />
        </div>

        {/* Bottom Tray */}
        <div className="flex items-center justify-between px-1 text-[6px] text-slate-400">
          <span>M126nw</span>
          <span className="text-sky-400 font-bold">Network Ready</span>
        </div>
      </div>
    </div>
  );
}

/** Dahua NVR Box (CCTV) Icon */
function DahuaNvrGraphic({ isHovered }: { isHovered: boolean }) {
  return (
    <div className={`relative flex flex-col items-center transition-all duration-200 ${isHovered ? 'scale-110' : ''}`}>
      {/* CCTV Camera Head Mounted on Top */}
      <div className="flex items-center gap-1 -mb-1">
        <div className="w-8 h-4 bg-slate-800 border-2 border-rose-400/80 rounded-l-full rounded-r-xs flex items-center justify-end pr-1 shadow-[0_0_10px_rgba(244,63,94,0.3)]">
          {/* Camera Lens */}
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping opacity-75" />
        </div>
        <div className="w-1.5 h-3 bg-slate-700 rounded-xs" />
      </div>

      {/* NVR 1U Chassis */}
      <div
        className={`w-28 h-12 rounded-xl border-2 flex flex-col justify-between p-2 relative
          bg-gradient-to-b from-slate-800 via-slate-850 to-slate-900 transition-all duration-200
          ${isHovered
            ? 'border-rose-300 shadow-[0_0_28px_rgba(244,63,94,0.5),inset_0_0_14px_rgba(244,63,94,0.15)]'
            : 'border-rose-500/70 shadow-[0_0_16px_rgba(244,63,94,0.25)]'
          }`}
      >
        {/* Brand & 4K label */}
        <div className="flex items-center justify-between px-1">
          <span className="text-[7px] font-black text-rose-400 uppercase tracking-wider">dahua</span>
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_6px_#ef4444]" />
            <span className="text-[6px] font-extrabold text-red-400 tracking-wider">REC</span>
          </div>
          <span className="text-[6px] text-slate-400 font-bold">4K NVR</span>
        </div>

        {/* HDD & Status LEDs */}
        <div className="flex items-center justify-between px-1 pt-1 border-t border-slate-700/60">
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" title="Power" />
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" title="HDD Activity" />
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" title="Network Link" />
          </div>
          <span className="text-[6px] text-rose-300 font-bold uppercase tracking-wider">8x CCTV Active</span>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Portal-Rendered Hover Tooltips for Devices
───────────────────────────────────────────────────────────── */

function FloatingTooltip({
  title,
  brand,
  model,
  badge,
  badgeColor,
  specs,
  mx,
  my,
}: {
  title: string;
  brand: string;
  model: string;
  badge: string;
  badgeColor: string;
  specs: { label: string; value: string; color?: string }[];
  mx: number;
  my: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({
    position: 'fixed',
    left: mx,
    top: my - 12,
    transform: 'translate(-50%, -100%)',
    zIndex: 99999,
    pointerEvents: 'none',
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
    if (top < 8) top = my + 24; // flip below if not enough room above
    setStyle({ position: 'fixed', left, top, zIndex: 99999, pointerEvents: 'none' });
  }, [mx, my]);

  return createPortal(
    <div
      ref={ref}
      style={style}
      className="w-72 rounded-2xl bg-slate-950/98 backdrop-blur border border-slate-700/90
                 shadow-[0_12px_45px_rgba(0,0,0,0.95),0_0_25px_rgba(6,182,212,0.2)]
                 p-4 text-xs font-mono text-slate-200 animate-fadeIn"
    >
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
        <div>
          <div className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400">{brand}</div>
          <div className="text-sm font-extrabold text-white">{title}</div>
          <div className="text-[10px] text-cyan-400 font-bold">{model}</div>
        </div>
        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${badgeColor}`}>
          {badge}
        </span>
      </div>

      <div className="space-y-1.5">
        {specs.map(({ label, value, color }) => (
          <div key={label} className="flex items-center justify-between px-2 py-1 rounded-lg bg-slate-900/80 border border-slate-800">
            <span className="text-slate-400 shrink-0 text-[10px]">{label}</span>
            <span className={`font-bold text-[11px] truncate text-right ${color ?? 'text-slate-200'}`} title={value}>
              {value}
            </span>
          </div>
        ))}
      </div>
    </div>,
    document.body,
  );
}

// Lab configuration
const labConfig = [
  {
    id: 'lab-1',
    label: 'Lab-1',
    sublabel: 'Software Lab (11 Systems)',
    roomTag: 'Room 1: Software Wing',
    color: '#06b6d4',
    glowColor: 'rgba(6,182,212,0.5)',
    borderColor: 'border-cyan-500',
    textColor: 'text-cyan-400',
    bgColor: 'bg-cyan-500/10',
    Icon: Wifi,
    connectionNote: 'Uplink from ZTE Router • Feeds Lab-2',
  },
  {
    id: 'lab-2',
    label: 'Lab-2',
    sublabel: 'Basic Lab (7 Systems)',
    roomTag: 'Room 2: Basic Computing',
    color: '#a855f7',
    glowColor: 'rgba(168,85,247,0.5)',
    borderColor: 'border-purple-500',
    textColor: 'text-purple-400',
    bgColor: 'bg-purple-500/10',
    Icon: Shield,
    connectionNote: 'Connected from Lab-1 Switch (Port 1 Uplink) • TP-Link 8-Port',
  },
  {
    id: 'lab-3',
    label: 'Lab-3',
    sublabel: 'Lab 3 Hall (8 Offline PCs)',
    roomTag: 'Room 3: Offline Hardware Hall',
    color: '#f59e0b',
    glowColor: 'rgba(245,158,11,0.5)',
    borderColor: 'border-amber-500',
    textColor: 'text-amber-400',
    bgColor: 'bg-amber-500/10',
    Icon: Cpu,
    connectionNote: 'No Switch • No Internet (Will Be In Future)',
  },
  {
    id: 'lab-4',
    label: 'Lab-4',
    sublabel: 'Lab 4 Hall (8 Systems)',
    roomTag: 'Room 4: Development Hall',
    color: '#10b981',
    glowColor: 'rgba(16,185,129,0.5)',
    borderColor: 'border-emerald-500',
    textColor: 'text-emerald-400',
    bgColor: 'bg-emerald-500/10',
    Icon: Layers,
    connectionNote: 'Direct Cable from ZTE Router • TP-Link 12-Port',
  },
];

export const CentralHubGraphic: React.FC<Props> = ({
  labs,
  onSelectLab,
  onScanSubnet,
  onSetAllOnline,
  isScanning,
  scanResult,
  onOpenManualModal,
  onNavigateToNetworkInfo,
}) => {
  const [hoveredDevice, setHoveredDevice] = useState<'router' | 'printer' | 'nvr' | null>(null);
  const [hoveredLabId, setHoveredLabId] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const containerRef = useRef<HTMLDivElement>(null);
  const hubRef = useRef<HTMLDivElement>(null);
  const routerRef = useRef<HTMLDivElement>(null);
  const printerRef = useRef<HTMLDivElement>(null);
  const nvrRef = useRef<HTMLDivElement>(null);
  const labRefs = useRef<(HTMLDivElement | null)[]>([null, null, null, null]);

  const [cables, setCables] = useState<CableDef[]>([]);

  const computeCables = useCallback(() => {
    if (!containerRef.current || !hubRef.current || !routerRef.current) return;
    const cRect = containerRef.current.getBoundingClientRect();
    const hubRect = hubRef.current.getBoundingClientRect();
    const rRect = routerRef.current.getBoundingClientRect();

    const rel = (x: number, y: number) => ({
      x: x - cRect.left,
      y: y - cRect.top,
    });

    const newCables: CableDef[] = [];

    // 1. IANT AI Network Monitor Dashboard Hub (bottom center) -> ZTE Router (top center)
    const hubBot = rel(hubRect.left + hubRect.width / 2, hubRect.bottom);
    const routerTop = rel(rRect.left + rRect.width / 2, rRect.top);
    newCables.push({
      id: 'hub-router',
      path: `M ${hubBot.x} ${hubBot.y} L ${routerTop.x} ${routerTop.y}`,
      color: '#22d3ee',
      label: 'ISP Fiber (GTPL 80Mbps)',
      labelX: (hubBot.x + routerTop.x) / 2,
      labelY: (hubBot.y + routerTop.y) / 2,
      isHighlighted: hoveredDevice === 'router',
      speed: 1.3,
    });

    // 2. ZTE Router (left edge) -> HP Printer (right edge)
    if (printerRef.current) {
      const pRect = printerRef.current.getBoundingClientRect();
      const rLeft = rel(rRect.left, rRect.top + rRect.height / 2);
      const pRight = rel(pRect.right, pRect.top + pRect.height / 2);
      newCables.push({
        id: 'router-printer',
        path: `M ${rLeft.x} ${rLeft.y} L ${pRight.x} ${pRight.y}`,
        color: '#38bdf8',
        label: 'Printer Cable',
        labelX: (rLeft.x + pRight.x) / 2,
        labelY: (rLeft.y + pRight.y) / 2 - 13,
        isHighlighted: hoveredDevice === 'printer' || hoveredDevice === 'router',
        speed: 1.8,
      });
    }

    // 3. ZTE Router (right edge) -> Dahua NVR Box (left edge)
    if (nvrRef.current) {
      const nRect = nvrRef.current.getBoundingClientRect();
      const rRight = rel(rRect.right, rRect.top + rRect.height / 2);
      const nLeft = rel(nRect.left, nRect.top + nRect.height / 2);
      newCables.push({
        id: 'router-nvr',
        path: `M ${rRight.x} ${rRight.y} L ${nLeft.x} ${nLeft.y}`,
        color: '#fb7185',
        label: 'NVR / CCTV Cable',
        labelX: (rRight.x + nLeft.x) / 2,
        labelY: (rRight.y + nLeft.y) / 2 - 13,
        isHighlighted: hoveredDevice === 'nvr' || hoveredDevice === 'router',
        speed: 1.6,
      });
    }

    // 4. ZTE Router (bottom left) -> Lab-1 Switch (top center)
    const lab1El = labRefs.current[0];
    if (lab1El) {
      const l1Rect = lab1El.getBoundingClientRect();
      const rBotLeft = rel(rRect.left + rRect.width * 0.28, rRect.bottom);
      const l1Top = rel(l1Rect.left + l1Rect.width / 2, l1Rect.top);
      newCables.push({
        id: 'router-lab1',
        path: `M ${rBotLeft.x} ${rBotLeft.y} L ${l1Top.x} ${l1Top.y}`,
        color: '#06b6d4',
        label: 'Router → Lab 1 Switch',
        labelX: (rBotLeft.x + l1Top.x) / 2 - 18,
        labelY: (rBotLeft.y + l1Top.y) / 2,
        isHighlighted: hoveredLabId === 'lab-1' || hoveredDevice === 'router',
        speed: 1.5,
      });
    }

    // 5. UNMISTAKABLE LAB 1 -> LAB 2 INTER-SWITCH CABLE
    const lab2El = labRefs.current[1];
    if (lab1El && lab2El) {
      const l1Rect = lab1El.getBoundingClientRect();
      const l2Rect = lab2El.getBoundingClientRect();

      const sameRow = Math.abs(l1Rect.top - l2Rect.top) < 60;
      if (sameRow) {
        // Direct horizontal trunk cable connecting Lab 1's right switch port to Lab 2's left switch port
        const p1 = rel(l1Rect.right, l1Rect.top + l1Rect.height * 0.45);
        const p2 = rel(l2Rect.left, l2Rect.top + l2Rect.height * 0.45);
        newCables.push({
          id: 'lab1-lab2',
          path: `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`,
          color: '#a855f7',
          label: 'Lab 1 ──► Lab 2',
          sublabel: 'Cascaded Switch Trunk',
          labelX: (p1.x + p2.x) / 2,
          labelY: (p1.y + p2.y) / 2 - 15,
          isHighlighted: hoveredLabId === 'lab-1' || hoveredLabId === 'lab-2',
          speed: 1.2,
          strokeWidth: 4,
        });
      } else {
        const p1 = rel(l1Rect.left + l1Rect.width / 2, l1Rect.bottom);
        const p2 = rel(l2Rect.left + l2Rect.width / 2, l2Rect.top);
        newCables.push({
          id: 'lab1-lab2',
          path: `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`,
          color: '#a855f7',
          label: 'Lab 1 ──► Lab 2 Cable',
          labelX: (p1.x + p2.x) / 2,
          labelY: (p1.y + p2.y) / 2,
          isHighlighted: hoveredLabId === 'lab-1' || hoveredLabId === 'lab-2',
          speed: 1.2,
          strokeWidth: 4,
        });
      }
    }

    // 6. ZTE Router (bottom right) -> Lab-4 Switch (top center)
    // Lab-3 is completely air-gapped / offline (NO CABLE)
    const lab4El = labRefs.current[3];
    if (lab4El) {
      const l4Rect = lab4El.getBoundingClientRect();
      const rBotRight = rel(rRect.left + rRect.width * 0.72, rRect.bottom);
      const l4Top = rel(l4Rect.left + l4Rect.width / 2, l4Rect.top);
      newCables.push({
        id: 'router-lab4',
        path: `M ${rBotRight.x} ${rBotRight.y} L ${l4Top.x} ${l4Top.y}`,
        color: '#10b981',
        label: 'Direct Router → Lab 4 Cable',
        labelX: (rBotRight.x + l4Top.x) / 2 + 18,
        labelY: (rBotRight.y + l4Top.y) / 2,
        isHighlighted: hoveredLabId === 'lab-4' || hoveredDevice === 'router',
        speed: 1.6,
      });
    }

    setCables(newCables);
  }, [hoveredDevice, hoveredLabId]);

  useEffect(() => {
    const t = setTimeout(computeCables, 80);
    window.addEventListener('resize', computeCables);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', computeCables);
    };
  }, [computeCables, labs]);

  const totalWorkstations = labs.reduce((s, l) => s + l.pc_count, 0);
  const totalOnline = labs.reduce((s, l) => s + l.online_count, 0);
  const totalOffline = labs.reduce((s, l) => s + l.offline_count, 0);

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 font-mono">
      {/* ─── Top Control Bar ─── */}
      <div className="px-6 py-3 border-b border-slate-800 bg-slate-950/90 backdrop-blur flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs">
          <span className="px-3 py-1.5 rounded-full bg-slate-900 border border-slate-700 text-slate-300 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-slate-400 inline-block" />
            Total Systems: <strong className="text-white">{totalWorkstations}</strong>
          </span>
          <span className="px-3 py-1.5 rounded-full bg-emerald-950/60 border border-emerald-700/50 text-emerald-300 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse" />
            Online: <strong>{totalOnline}</strong>
          </span>
          <span className="px-3 py-1.5 rounded-full bg-amber-950/60 border border-amber-700/50 text-amber-300 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
            Offline (Lab 3): <strong>{totalOffline}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onScanSubnet}
            disabled={isScanning}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] disabled:opacity-50 active:scale-95"
          >
            <Scan className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
            {isScanning ? 'Scanning...' : 'Scan Subnet'}
          </button>
          <button
            onClick={onSetAllOnline}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 font-semibold text-xs transition-all"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Set All Online
          </button>
          <button
            onClick={() => onOpenManualModal('lab-3')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold text-xs transition-all"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Lab 3 Manual Specs
          </button>
        </div>
      </div>

      {/* ─── Scan Result Banner ─── */}
      {scanResult && (
        <div className="mx-6 mt-3 p-3 rounded-xl bg-cyan-950/70 border border-cyan-700/60 text-xs font-mono text-cyan-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>
              Subnet Scan ({scanResult.subnet}): {scanResult.online_count} online devices in {scanResult.scan_duration_ms}ms.
            </span>
          </div>
          <span className="text-[10px] text-cyan-300 bg-cyan-900/60 px-2.5 py-0.5 rounded border border-cyan-600/40">
            Host: {scanResult.local_host_ip} • ARP: {scanResult.arp_active_ips.length} active
          </span>
        </div>
      )}

      {/* ─── MAIN TOPOLOGY CANVAS (IANT PALANPUR INFRASTRUCTURE) ─── */}
      <div
        ref={containerRef}
        className="relative flex-1 flex flex-col items-center pt-6 pb-14 px-4 overflow-hidden"
        style={{ minHeight: 720 }}
      >
        {/* Subtle grid background overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(#1e293b 1px, transparent 1px)',
            backgroundSize: '28px 28px',
            opacity: 0.45,
            zIndex: 0,
          }}
        />

        {/* ─── SVG CABLES LAYER ─── */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ zIndex: 1 }}
        >
          <defs>
            <filter id="hub-cable-glow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {cables.map((c) => {
            const pid = `map-cable-${c.id}`;
            const sw = c.strokeWidth ?? 2.8;
            return (
              <g key={c.id}>
                <path id={pid} d={c.path} fill="none" />
                {/* Soft outer aura */}
                <path
                  d={c.path}
                  fill="none"
                  stroke={c.color}
                  strokeWidth={c.isHighlighted ? sw * 3.5 : sw * 2.2}
                  strokeOpacity={c.isHighlighted ? 0.35 : 0.16}
                  strokeLinecap="round"
                />
                {/* Solid cable line */}
                <path
                  d={c.path}
                  fill="none"
                  stroke={c.color}
                  strokeWidth={c.isHighlighted ? sw + 1 : sw}
                  strokeOpacity={c.isHighlighted ? 1 : 0.9}
                  strokeLinecap="round"
                  filter="url(#hub-cable-glow)"
                />
                {/* Flowing animated packet */}
                <circle r={c.strokeWidth ? 5 : 4.5} fill="#ffffff" opacity="0.95">
                  <animateMotion dur={`${c.speed}s`} repeatCount="indefinite">
                    <mpath href={`#${pid}`} />
                  </animateMotion>
                </circle>
                <circle r={c.strokeWidth ? 3.5 : 3} fill={c.color} opacity="0.85">
                  <animateMotion dur={`${c.speed}s`} repeatCount="indefinite" begin={`${c.speed * 0.5}s`}>
                    <mpath href={`#${pid}`} />
                  </animateMotion>
                </circle>

                {/* Cable badge pill */}
                {(() => {
                  const pillWidth = Math.max(110, c.label.length * 7.5 + 24);
                  const halfW = pillWidth / 2;
                  return (
                    <g transform={`translate(${c.labelX}, ${c.labelY})`}>
                      <rect
                        x={-halfW}
                        y={-11}
                        width={pillWidth}
                        height={22}
                        rx={11}
                        fill="#020617"
                        stroke={c.color}
                        strokeWidth={c.isHighlighted ? '1.8' : '1.2'}
                        strokeOpacity={c.isHighlighted ? 0.95 : 0.75}
                      />
                      <text
                        x={0}
                        y={3.5}
                        textAnchor="middle"
                        fill="#f8fafc"
                        fontSize="9.5"
                        fontWeight="800"
                        letterSpacing="0.02em"
                      >
                        {c.label}
                      </text>
                    </g>
                  );
                })()}
              </g>
            );
          })}
        </svg>

        {/* ─── LEVEL 1: IANT AI NETWORK MONITOR DASHBOARD (TOP) ─── */}
        <div
          ref={hubRef}
          className="relative z-10 flex flex-col items-center"
        >
          <div className="px-8 py-3.5 rounded-2xl bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 border-2 border-cyan-400/80 shadow-[0_0_35px_rgba(6,182,212,0.3)] flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center shadow-[0_0_16px_rgba(6,182,212,0.3)]">
              <Radio className="w-6 h-6 text-cyan-400 animate-pulse" />
            </div>
            <div className="text-left">
              <div className="text-[9px] text-cyan-400 uppercase tracking-widest font-extrabold">
                IANT Computer Education Palanpur
              </div>
              <h1 className="text-lg font-black text-white tracking-wide leading-tight">
                IANT AI Network Monitor Dashboard
              </h1>
              <div className="text-[10px] text-slate-400">
                Primary ISP: <span className="text-cyan-300 font-bold">GTPL Broadband (80 Mbps Optical Plan)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Vertical gap between Hub and Router */}
        <div className="h-16 sm:h-20 w-full" />

        {/* ─── LEVEL 2: HP PRINTER (LEFT)  ◄───  ZTE ROUTER (CENTER)  ───►  DAHUA NVR (RIGHT) ─── */}
        <div className="relative z-10 w-full max-w-4xl flex items-center justify-between gap-6 px-4 sm:px-12">

          {/* 1. HP LASERJET PRINTER (LEFT) */}
          <div
            ref={printerRef}
            onMouseMove={(e) => {
              setMousePos({ x: e.clientX, y: e.clientY });
              setHoveredDevice('printer');
            }}
            onMouseLeave={() => setHoveredDevice(null)}
            className="flex flex-col items-center cursor-pointer group select-none"
          >
            <HpPrinterGraphic isHovered={hoveredDevice === 'printer'} />
            <div className="mt-2 text-center">
              <span className="text-xs font-black text-sky-300 group-hover:text-white transition-colors">
                HP LaserJet
              </span>
              <div className="text-[8px] text-slate-400">Printer</div>
            </div>
          </div>

          {/* 2. ZTE GIGABIT ROUTER (CENTER) */}
          <div
            ref={routerRef}
            onClick={onNavigateToNetworkInfo}
            onMouseMove={(e) => {
              setMousePos({ x: e.clientX, y: e.clientY });
              setHoveredDevice('router');
            }}
            onMouseLeave={() => setHoveredDevice(null)}
            className="flex flex-col items-center cursor-pointer group select-none"
            title="Click to open Phase 2 Network Info & Live Speed Test"
          >
            <ZteRouterGraphic isHovered={hoveredDevice === 'router'} />
            <div className="mt-2 text-center">
              <span className="text-xs font-black text-cyan-300 group-hover:text-white transition-colors">
                ZTE Router
              </span>
              <div className="text-[8px] text-cyan-400 font-bold group-hover:underline">
                192.168.1.1 • Test Speed ⚡
              </div>
            </div>
          </div>

          {/* 3. DAHUA NVR BOX (CCTV) (RIGHT) */}
          <div
            ref={nvrRef}
            onMouseMove={(e) => {
              setMousePos({ x: e.clientX, y: e.clientY });
              setHoveredDevice('nvr');
            }}
            onMouseLeave={() => setHoveredDevice(null)}
            className="flex flex-col items-center cursor-pointer group select-none"
          >
            <DahuaNvrGraphic isHovered={hoveredDevice === 'nvr'} />
            <div className="mt-2 text-center">
              <span className="text-xs font-black text-rose-300 group-hover:text-white transition-colors">
                Dahua NVR
              </span>
              <div className="text-[8px] text-slate-400">CCTV System</div>
            </div>
          </div>

        </div>

        {/* Hover Popout Details (Clean Mouse-Tracking Portal Tooltips) */}
        {hoveredDevice === 'router' && (
          <FloatingTooltip
            title="Main Gateway Router"
            brand="ZTE Corporation"
            model="ZTE F670L Dual-Band Optical Gateway"
            badge="ACTIVE GATEWAY"
            badgeColor="bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
            specs={[
              { label: 'Gateway IP', value: '192.168.1.1', color: 'text-cyan-300' },
              { label: 'Broadband', value: 'GTPL Fiber 80 Mbps', color: 'text-white' },
              { label: 'LAN Port 1', value: 'Lab 1 Switch (Software)', color: 'text-emerald-300' },
              { label: 'LAN Port 2', value: 'Lab 4 Switch (Development)', color: 'text-emerald-300' },
              { label: 'LAN Port 3', value: 'HP LaserJet Printer', color: 'text-sky-300' },
              { label: 'LAN Port 4', value: 'Dahua NVR (CCTV Cameras)', color: 'text-rose-300' },
            ]}
            mx={mousePos.x}
            my={mousePos.y}
          />
        )}

        {hoveredDevice === 'printer' && (
          <FloatingTooltip
            title="Network Laser Printer"
            brand="Hewlett-Packard (HP)"
            model="HP LaserJet Pro MFP M126nw"
            badge="LAN READY"
            badgeColor="bg-sky-500/20 text-sky-300 border-sky-500/40"
            specs={[
              { label: 'Interface', value: 'Fast Ethernet (RJ-45) to Router', color: 'text-sky-300' },
              { label: 'Assigned IP', value: '192.168.1.41', color: 'text-cyan-300' },
              { label: 'Function', value: 'Print / Scan / Copy', color: 'text-white' },
              { label: 'Sharing', value: 'Available for Lab 1, 2 & 4 Students', color: 'text-emerald-300' },
              { label: 'Status', value: 'Online • Tray Loaded Ready', color: 'text-emerald-300' },
            ]}
            mx={mousePos.x}
            my={mousePos.y}
          />
        )}

        {hoveredDevice === 'nvr' && (
          <FloatingTooltip
            title="NVR Surveillance System"
            brand="Dahua Technology"
            model="Dahua 8-Channel 4K NVR System"
            badge="RECORDING 24/7"
            badgeColor="bg-rose-500/20 text-rose-300 border-rose-500/40"
            specs={[
              { label: 'Interface', value: 'Dedicated Cable to ZTE Router', color: 'text-rose-300' },
              { label: 'Assigned IP', value: '192.168.1.2', color: 'text-cyan-300' },
              { label: 'CCTV Cameras', value: '8 HD Cameras (Labs & Hall)', color: 'text-white' },
              { label: 'Storage', value: '2 TB Surveillance Hard Disk', color: 'text-amber-300' },
              { label: 'Feed Status', value: 'All 8 Streams Live Recording', color: 'text-emerald-300' },
            ]}
            mx={mousePos.x}
            my={mousePos.y}
          />
        )}

        {/* Vertical gap between Devices and Labs */}
        <div className="h-32 sm:h-36 w-full" />

        {/* ─── LEVEL 3: THE 4 LABS WITH WIDE PHYSICAL SEPARATION ─── */}
        <div className="relative z-10 w-full max-w-[1560px] px-4 sm:px-8">

          {/* Section Header */}
          <div className="flex items-center justify-between mb-5 px-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
              <span className="text-xs font-black uppercase tracking-wider text-slate-300">
                IANT Palanpur Lab Wings & Infrastructure
              </span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">
              Click any lab room to enter full workstation topology
            </span>
          </div>

          {/* 4 Lab Room Cards with Wide Physical Separation and Clear Corridor Spacing */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-12 lg:gap-16 xl:gap-20">
            {labConfig.map((cfg, idx) => {
              const lab = labs.find((l) => l.id === cfg.id);
              const pcCount = lab?.pc_count ?? '–';
              const onlineCount = lab?.online_count ?? 0;
              const isHovered = hoveredLabId === cfg.id;
              const isOfflineLab = cfg.id === 'lab-3';
              const { Icon } = cfg;

              return (
                <div
                  key={cfg.id}
                  ref={(el) => { labRefs.current[idx] = el; }}
                  onClick={() => onSelectLab(cfg.id)}
                  onMouseEnter={() => {
                    setHoveredLabId(cfg.id);
                    setTimeout(computeCables, 10);
                  }}
                  onMouseLeave={() => setHoveredLabId(null)}
                  className={`
                    relative flex flex-col justify-between p-5 rounded-2xl cursor-pointer
                    bg-slate-900/98 border-2 transition-all duration-200 select-none
                    ${isOfflineLab ? 'border-dashed border-amber-500/70 hover:border-amber-400' : `${cfg.borderColor}/60 hover:border-opacity-100`}
                  `}
                  style={{
                    minHeight: 220,
                    boxShadow: isHovered
                      ? `0 0 35px ${cfg.glowColor}, inset 0 0 20px ${cfg.glowColor.replace('0.5', '0.08')}`
                      : '0 8px 30px rgba(0,0,0,0.7)',
                    borderColor: isHovered ? cfg.color : undefined,
                    transform: isHovered ? 'translateY(-4px)' : 'translateY(0)',
                  }}
                >
                  {/* Visual RJ45 Link Anchors for Lab 1 and Lab 2 */}
                  {cfg.id === 'lab-1' && (
                    <div
                      title="Trunk Cable to Lab 2"
                      className="absolute -right-3 top-[45%] -translate-y-1/2 w-6 h-6 rounded-lg bg-purple-500/30 border border-purple-400 flex items-center justify-center shadow-[0_0_12px_#a855f7] z-20"
                    >
                      <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
                    </div>
                  )}

                  {cfg.id === 'lab-2' && (
                    <div
                      title="Uplink Port from Lab 1"
                      className="absolute -left-3 top-[45%] -translate-y-1/2 w-6 h-6 rounded-lg bg-purple-500/30 border border-purple-400 flex items-center justify-center shadow-[0_0_12px_#a855f7] z-20"
                    >
                      <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
                    </div>
                  )}

                  {/* Top Bar: Room Tag + Status */}
                  <div className="flex items-center justify-between gap-1 pb-2 border-b border-slate-800">
                    <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400">
                      {cfg.roomTag}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[8.5px] font-black uppercase tracking-wider border ${
                        isOfflineLab
                          ? 'bg-red-500/15 border-red-500/40 text-red-300'
                          : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      }`}
                    >
                      {isOfflineLab ? 'OFFLINE' : 'ONLINE'}
                    </span>
                  </div>

                  {/* Body: Lab Name & Icon */}
                  <div className="my-3 flex items-center gap-3">
                    <div
                      className="w-13 h-13 rounded-2xl flex items-center justify-center border shrink-0 transition-all duration-200"
                      style={{
                        backgroundColor: `${cfg.color}18`,
                        borderColor: `${cfg.color}55`,
                        boxShadow: isHovered ? `0 0 20px ${cfg.glowColor}` : 'none',
                      }}
                    >
                      <Icon className="w-7 h-7" style={{ color: cfg.color }} />
                    </div>

                    <div className="min-w-0">
                      <div className="text-base font-black tracking-wide leading-tight" style={{ color: cfg.color }}>
                        {cfg.label}
                      </div>
                      <div className="text-[11px] text-white font-extrabold truncate">
                        {cfg.sublabel}
                      </div>
                      <div className="text-[9px] text-slate-400 mt-0.5 leading-tight">
                        {cfg.connectionNote}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Strip: Systems Count + Open Topology CTA */}
                  <div className="flex items-center justify-between pt-2.5 border-t border-slate-800/80 text-[10px] font-bold">
                    <div className="flex items-center gap-1.5 text-slate-300">
                      <Cpu className="w-3.5 h-3.5 text-slate-400" />
                      <span>{pcCount} Systems • {isOfflineLab ? 'All Offline' : `${onlineCount} Online`}</span>
                    </div>

                    <div
                      className="flex items-center gap-1 font-extrabold transition-all"
                      style={{
                        color: isHovered ? cfg.color : '#94a3b8',
                        transform: isHovered ? 'translateX(2px)' : 'translateX(0)',
                      }}
                    >
                      <span>Explore</span>
                      <ArrowRight className="w-3 h-3" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

      </div>
    </div>
  );
};
