import React, { useState, useEffect, useCallback } from 'react';
import type { LabItem, ScanResult } from './types';
import { api } from './services/api';
import { CentralHubGraphic } from './components/CentralHubGraphic';
import { HorizontalLabTopology } from './components/HorizontalLabTopology';
import { ManualEntryModal } from './components/ManualEntryModal';
import { NetworkInfoView } from './components/NetworkInfoView';
import { NetworkAuditView } from './components/NetworkAuditView';
import { Sidebar, type MainNavigationTab } from './components/Sidebar';
import {
  Radio,
  Sun,
  Moon,
  Menu,
  RefreshCw,
} from 'lucide-react';

export const App: React.FC = () => {
  // Navigation State: 'lab-topology' (Phase 1) or 'network-info' (Phase 2)
  const [mainNavTab, setMainNavTab] = useState<MainNavigationTab>('lab-topology');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Sub-Navigation for Phase 1: 'hub' (Central 4-Line Map) or 'topology' (Horizontal Switch & PCs)
  const [viewMode, setViewMode] = useState<'hub' | 'topology'>('hub');
  const [activeLabId, setActiveLabId] = useState<string>('lab-1');

  // Multi-Lab State
  const [labs, setLabs] = useState<LabItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [secondsUntilNextRefresh, setSecondsUntilNextRefresh] = useState(30);
  const [isAutoRefreshEnabled, setIsAutoRefreshEnabled] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [manualModalLabId, setManualModalLabId] = useState<string | null>(null);

  // Sync dark mode class
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Fetch Labs from backend (supports silent background update for 30s auto-refresh)
  const fetchLabs = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) {
        setIsLoading(true);
      } else {
        setIsRefreshing(true);
      }
      const res = await api.getLabs();
      if (res.labs) {
        setLabs(res.labs);
      }
    } catch (err) {
      console.error('Failed to fetch labs:', err);
    } finally {
      if (!isSilent) setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchLabs(false);
  }, [fetchLabs]);

  // 30-Second Auto Refresh Timer
  useEffect(() => {
    if (!isAutoRefreshEnabled) return;

    const timer = setInterval(() => {
      setSecondsUntilNextRefresh((prev) => {
        if (prev <= 1) {
          fetchLabs(true);
          return 30;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [fetchLabs, isAutoRefreshEnabled]);

  const handleManualRefresh = () => {
    setSecondsUntilNextRefresh(30);
    fetchLabs(true);
  };

  // Live Subnet Scan (ARP table + ICMP Ping sweep)
  const handleScanSubnet = async () => {
    setIsScanning(true);
    try {
      const res = await api.triggerScan();
      if (res.scan) {
        setScanResult(res.scan);
      }
      await fetchLabs();
    } catch (err: any) {
      console.error('Scan error:', err);
    } finally {
      setIsScanning(false);
    }
  };

  // Set All Connected Online (for testing/demo)
  const handleSetAllOnline = async () => {
    try {
      await api.setOnlineAll();
      await fetchLabs();
    } catch (err: any) {
      console.error('Failed to set online:', err);
    }
  };

  const selectedLab = labs.find((l) => l.id === activeLabId) || labs[0];
  const totalWorkstations = labs.reduce((sum, l) => sum + l.pc_count, 0);
  const totalOnline = labs.reduce((sum, l) => sum + l.online_count, 0);
  const totalOffline = labs.reduce((sum, l) => sum + l.offline_count, 0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans transition-colors selection:bg-cyan-500 selection:text-slate-950">
      {/* Top Application Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/90 border-b border-slate-800 px-4 sm:px-6 py-3 transition-colors shadow-md">
        <div className="w-full flex flex-wrap items-center justify-between gap-4">
          {/* Brand Identity & Sidebar Toggle */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarCollapsed((p) => !p)}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition-colors"
              title="Toggle sidebar menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div
              onClick={() => {
                setMainNavTab('lab-topology');
                setViewMode('hub');
              }}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 group-hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all">
                <Radio className="w-5 h-5 animate-pulse text-cyan-400" />
              </div>
              <div>
                <div className="text-base font-extrabold tracking-wider text-white font-mono flex items-center gap-2">
                  <span>IANT AI NETWORK MONITOR DASHBOARD</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-black border ${
                    mainNavTab === 'lab-topology'
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                      : mainNavTab === 'network-info'
                      ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  }`}>
                    {mainNavTab === 'lab-topology'
                      ? 'PHASE 1: LAB TOPOLOGY'
                      : mainNavTab === 'network-info'
                      ? 'PHASE 2: NETWORK INFO'
                      : 'PHASE 3: NETWORK AUDIT'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 font-mono">
                  IANT Palanpur Campus • Gateway: <strong className="text-cyan-400">192.168.1.1 (GTPL 80Mbps)</strong>
                </div>
              </div>
            </div>
          </div>

          {/* View breadcrumb — when inside a specific lab's topology view */}
          {mainNavTab === 'lab-topology' && viewMode === 'topology' && (
            <button
              onClick={() => setViewMode('hub')}
              className="flex items-center gap-2 px-4 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-cyan-400 font-mono text-xs transition-colors"
            >
              ← Back to Main Map
            </button>
          )}

          {/* Right Status Badges & Controls */}
          <div className="flex items-center gap-2.5 font-mono text-xs">
            {/* 30-Second Auto-Refresh Badge & Action */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px] shadow-sm">
              <button
                onClick={handleManualRefresh}
                disabled={isRefreshing}
                title="Click to refresh now"
                className="flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 transition-colors disabled:opacity-50 font-bold"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Auto-Sync</span>
              </button>
              <span className="text-slate-600">•</span>
              <button
                onClick={() => setIsAutoRefreshEnabled((prev) => !prev)}
                title={isAutoRefreshEnabled ? 'Auto-refresh active every 30s (Click to pause)' : 'Auto-refresh paused (Click to resume)'}
                className={`font-bold font-mono min-w-[24px] text-center px-1 rounded transition-colors ${
                  isAutoRefreshEnabled ? 'text-emerald-400 hover:bg-emerald-500/10' : 'text-amber-400 hover:bg-amber-500/10'
                }`}
              >
                {isAutoRefreshEnabled ? `${secondsUntilNextRefresh}s` : 'Paused'}
              </button>
            </div>

            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px]">
              <span className="text-slate-400">Total PCs:</span>
              <span className="font-bold text-white">{totalWorkstations}</span>
              <span className="text-slate-600">•</span>
              <span className="font-bold text-emerald-400">{totalOnline} Online</span>
              <span className="text-slate-600">•</span>
              <span className="font-bold text-amber-400">{totalOffline} Offline</span>
            </div>

            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-cyan-400 border border-slate-800 transition-colors"
              title="Toggle theme"
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout Area: Left Menu Sidebar + Workspace Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar Menu */}
        <Sidebar
          activeTab={mainNavTab}
          onSelectTab={(tab) => {
            setMainNavTab(tab);
            if (tab === 'lab-topology') {
              setViewMode('hub');
            }
          }}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed((p) => !p)}
        />

        {/* Dynamic Main Content Workspace */}
        <main className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3 font-mono text-slate-400">
              <Radio className="w-8 h-8 text-cyan-400 animate-pulse" />
              <span>Loading IANT Network Infrastructure...</span>
            </div>
          ) : mainNavTab === 'network-audit' ? (
            /* PHASE 3: NETWORK AUDIT & HARDWARE INVENTORY */
            <NetworkAuditView />
          ) : mainNavTab === 'network-info' ? (
            /* PHASE 2: NETWORK INFO & LIVE CLOUDFLARE SPEED TEST VIEW */
            <NetworkInfoView
              onNavigateToLabTopology={() => {
                setMainNavTab('lab-topology');
                setViewMode('hub');
              }}
            />
          ) : viewMode === 'hub' ? (
            /* PHASE 1 - VIEW 1: CENTRAL GRAPHICAL NETWORK MAP */
            <CentralHubGraphic
              labs={labs}
              onSelectLab={(labId) => {
                setActiveLabId(labId);
                setViewMode('topology');
              }}
              onScanSubnet={handleScanSubnet}
              onSetAllOnline={handleSetAllOnline}
              isScanning={isScanning}
              scanResult={scanResult}
              onOpenManualModal={(labId) => setManualModalLabId(labId)}
              onNavigateToNetworkInfo={() => setMainNavTab('network-info')}
            />
          ) : (
            /* PHASE 1 - VIEW 2: HORIZONTAL LAB WORKSTATION TOPOLOGY */
            selectedLab && (
              <HorizontalLabTopology
                lab={selectedLab}
                allLabs={labs}
                onSelectLab={(labId) => setActiveLabId(labId)}
                onBack={() => setViewMode('hub')}
                onScanSubnet={handleScanSubnet}
                onSetAllOnline={handleSetAllOnline}
                isScanning={isScanning}
                onOpenManualModal={(labId) => setManualModalLabId(labId)}
              />
            )
          )}
        </main>
      </div>

      {/* Manual Spec Entry Modal for Lab 3 */}
      {manualModalLabId && (
        <ManualEntryModal
          labId={manualModalLabId}
          onClose={() => setManualModalLabId(null)}
          onSuccess={fetchLabs}
        />
      )}
    </div>
  );
};

export default App;
