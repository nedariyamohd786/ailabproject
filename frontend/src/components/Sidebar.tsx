import React from 'react';
import {
  Layers,
  Globe,
  Radio,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Zap,
  ClipboardList,
} from 'lucide-react';

export type MainNavigationTab = 'lab-topology' | 'network-info' | 'network-audit';

interface Props {
  activeTab: MainNavigationTab;
  onSelectTab: (tab: MainNavigationTab) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<Props> = ({
  activeTab,
  onSelectTab,
  isCollapsed,
  onToggleCollapse,
}) => {
  return (
    <aside
      className={`shrink-0 border-r border-slate-800 bg-slate-950/98 flex flex-col justify-between transition-all duration-300 z-40 select-none ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
      style={{ minHeight: 'calc(100vh - 65px)' }}
    >
      {/* ── Top Navigation Menu Items ── */}
      <div className="p-3.5 space-y-6">
        {/* Institute Brand Sub-Tag */}
        {!isCollapsed && (
          <div className="px-3 pt-2">
            <div className="text-[9px] font-black tracking-widest text-cyan-400 uppercase">
              IANT Palanpur
            </div>
            <div className="text-[11px] font-extrabold text-white mt-0.5">
              Infrastructure Suite
            </div>
          </div>
        )}

        {/* Navigation Items */}
        <nav className="space-y-2">
          {/* 1st Menu: IANT Lab Topology */}
          <button
            onClick={() => onSelectTab('lab-topology')}
            title="IANT Lab Topology"
            className={`w-full flex items-center gap-3.5 px-3.5 py-3 rounded-2xl font-mono text-xs font-bold transition-all ${
              activeTab === 'lab-topology'
                ? 'bg-cyan-500/15 border-2 border-cyan-400 text-cyan-300 shadow-[0_0_20px_rgba(6,182,212,0.25)]'
                : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                activeTab === 'lab-topology'
                  ? 'bg-cyan-500 text-slate-950 shadow-[0_0_12px_#22d3ee]'
                  : 'bg-slate-900 text-slate-400'
              }`}
            >
              <Layers className="w-4 h-4" />
            </div>

            {!isCollapsed && (
              <div className="text-left min-w-0">
                <div className="truncate font-black text-white text-xs">
                  IANT Lab Topology
                </div>
                <div className="text-[9px] text-slate-400 truncate">
                  Phase 1 • 4 Labs & Switch Ring
                </div>
              </div>
            )}
          </button>

          {/* 2nd Menu: Network Info */}
          <button
            onClick={() => onSelectTab('network-info')}
            title="Network Info"
            className={`w-full flex items-center gap-3.5 px-3.5 py-3 rounded-2xl font-mono text-xs font-bold transition-all relative ${
              activeTab === 'network-info'
                ? 'bg-purple-500/15 border-2 border-purple-400 text-purple-300 shadow-[0_0_20px_rgba(168,85,247,0.25)]'
                : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                activeTab === 'network-info'
                  ? 'bg-purple-500 text-slate-950 shadow-[0_0_12px_#c084fc]'
                  : 'bg-slate-900 text-slate-400'
              }`}
            >
              <Globe className="w-4 h-4" />
            </div>

            {!isCollapsed && (
              <div className="text-left min-w-0">
                <div className="truncate font-black text-white text-xs flex items-center gap-1.5">
                  <span>Network Info</span>
                  <span className="px-1.5 py-0.2 rounded text-[8px] bg-purple-500/20 text-purple-300 border border-purple-500/40 font-black">
                    PHASE 2
                  </span>
                </div>
                <div className="text-[9px] text-slate-400 truncate">
                  GTPL 80M • ZTE • Speed Test
                </div>
              </div>
            )}
          </button>

          {/* 3rd Menu: Network Audit & Inventory */}
          <button
            onClick={() => onSelectTab('network-audit')}
            title="Network Audit & Inventory"
            className={`w-full flex items-center gap-3.5 px-3.5 py-3 rounded-2xl font-mono text-xs font-bold transition-all relative ${
              activeTab === 'network-audit'
                ? 'bg-emerald-500/15 border-2 border-emerald-400 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.25)]'
                : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                activeTab === 'network-audit'
                  ? 'bg-emerald-500 text-slate-950 shadow-[0_0_12px_#34d399]'
                  : 'bg-slate-900 text-slate-400'
              }`}
            >
              <ClipboardList className="w-4 h-4" />
            </div>

            {!isCollapsed && (
              <div className="text-left min-w-0">
                <div className="truncate font-black text-white text-xs flex items-center gap-1.5">
                  <span>Network Audit</span>
                  <span className="px-1.5 py-0.2 rounded text-[8px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-black">
                    PHASE 3
                  </span>
                </div>
                <div className="text-[9px] text-slate-400 truncate">
                  Live Audit • 44 Nodes • Real IP/MAC
                </div>
              </div>
            )}
          </button>
        </nav>
      </div>

      {/* ── Bottom Section: Quick Telemetry & Collapse Toggle ── */}
      <div className="p-3.5 space-y-3 border-t border-slate-800/80">
        {!isCollapsed && (
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2 text-[10px] font-mono">
            <div className="flex items-center justify-between text-slate-400">
              <span className="flex items-center gap-1">
                <Radio className="w-3 h-3 text-cyan-400 animate-pulse" />
                ISP Link:
              </span>
              <strong className="text-cyan-300">GTPL 80Mbps</strong>
            </div>
            <div className="flex items-center justify-between text-slate-400">
              <span className="flex items-center gap-1">
                <Zap className="w-3 h-3 text-emerald-400" />
                Router:
              </span>
              <strong className="text-white">ZTE F670L</strong>
            </div>
            <div className="flex items-center justify-between text-slate-400">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-purple-400" />
                Security:
              </span>
              <strong className="text-purple-300">MAC Whitelist</strong>
            </div>
          </div>
        )}

        {/* Collapse / Expand Toggle Button */}
        <button
          onClick={onToggleCollapse}
          className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
};
