import React from 'react';
import {
  LayoutDashboard,
  Network,
  Cpu,
  Activity,
  Shield,
  Radio,
  Lock,
  Server,
  Laptop,
} from 'lucide-react';

export type TabKey =
  | 'labs'
  | 'topology'
  | 'overview'
  | 'system'
  | 'network'
  | 'processes'
  | 'security';

interface Props {
  currentTab: TabKey;
  setCurrentTab: (tab: TabKey) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  activeLabId?: string;
  onSelectLab?: (labId: string) => void;
}

export const Sidebar: React.FC<Props> = ({
  currentTab,
  setCurrentTab,
  isOpen,
  setIsOpen,
}) => {
  const primaryNavItems: {
    key: TabKey;
    label: string;
    icon: React.ReactNode;
    badge?: string;
    color?: string;
  }[] = [
    {
      key: 'labs',
      label: '4 Labs Dashboard',
      icon: <LayoutDashboard className="w-5 h-5" />,
      badge: '4 Labs / 37 PCs',
      color: 'text-cyan-400',
    },
    {
      key: 'topology',
      label: 'Network Topology',
      icon: <Network className="w-5 h-5" />,
      badge: 'Interactive',
      color: 'text-emerald-400',
    },
  ];

  const hostNavItems: {
    key: TabKey;
    label: string;
    icon: React.ReactNode;
    badge?: string;
  }[] = [
    {
      key: 'overview',
      label: 'Host Overview',
      icon: <Laptop className="w-4 h-4" />,
    },
    {
      key: 'system',
      label: 'System & CPU/RAM',
      icon: <Cpu className="w-4 h-4" />,
    },
    {
      key: 'network',
      label: 'Host Wi-Fi & LAN',
      icon: <Server className="w-4 h-4" />,
    },
    {
      key: 'processes',
      label: 'Running Processes',
      icon: <Activity className="w-4 h-4" />,
    },
    {
      key: 'security',
      label: 'Windows Defender',
      icon: <Shield className="w-4 h-4" />,
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/60 z-30 lg:hidden backdrop-blur-sm"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-slate-900 border-r border-slate-800 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 border-b border-slate-800/80 gap-3">
          <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-extrabold tracking-wider text-white font-mono flex items-center gap-1.5">
              <span>IANT ARCHITECT</span>
            </div>
            <div className="text-[10px] text-cyan-400 tracking-widest font-mono uppercase">
              4-Lab Infrastructure
            </div>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 px-3 py-4 space-y-6 overflow-y-auto">
          {/* Primary Infrastructure Section */}
          <div className="space-y-1.5">
            <div className="px-3 text-[10px] font-mono font-bold tracking-wider uppercase text-cyan-400/80">
              Infrastructure Operations
            </div>
            {primaryNavItems.map((item) => {
              const isActive = currentTab === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => {
                    setCurrentTab(item.key);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-mono font-medium transition-all group ${
                    isActive
                      ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 shadow-[0_0_20px_rgba(6,182,212,0.18)] font-bold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`transition-colors ${
                        isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-cyan-300'
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span className="tracking-wide">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold ${
                        isActive
                          ? 'bg-cyan-400 text-slate-950'
                          : 'bg-slate-800 text-cyan-300 border border-slate-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Host Machine Diagnostics Section */}
          <div className="space-y-1.5 pt-3 border-t border-slate-800/80">
            <div className="px-3 text-[10px] font-mono font-bold tracking-wider uppercase text-slate-400">
              Host Node Diagnostics
            </div>
            {hostNavItems.map((item) => {
              const isActive = currentTab === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => {
                    setCurrentTab(item.key);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all group ${
                    isActive
                      ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`transition-colors ${
                        isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Privacy & Network Security Note */}
        <div className="p-3.5 m-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 text-xs text-slate-400 space-y-1.5 font-mono">
          <div className="flex items-center gap-1.5 text-cyan-400 font-bold text-[11px]">
            <Lock className="w-3.5 h-3.5" />
            <span>IANT LAB GATEWAY</span>
          </div>
          <p className="text-[10px] leading-relaxed text-slate-400">
            Subnet: <code className="text-cyan-300">10.123.122.0/24</code>
            <br />
            Lab 3 Air-Gapped: <code className="text-amber-400">192.168.30.0/24</code>
          </p>
        </div>
      </aside>
    </>
  );
};
