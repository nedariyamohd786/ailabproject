import React, { useState, useEffect, useCallback } from 'react';
import type { LabItem, ScanResult } from './types';
import { api } from './services/api';
import { CentralHubGraphic } from './components/CentralHubGraphic';
import { HorizontalLabTopology } from './components/HorizontalLabTopology';
import { ManualEntryModal } from './components/ManualEntryModal';
import {
  Radio,
  Sun,
  Moon,
  Layers,
} from 'lucide-react';

export const App: React.FC = () => {
  // Navigation State: 'hub' (Central 4-Line Map) or 'topology' (Horizontal Switch & PCs)
  const [viewMode, setViewMode] = useState<'hub' | 'topology'>('hub');
  const [activeLabId, setActiveLabId] = useState<string>('lab-1');

  // Multi-Lab State
  const [labs, setLabs] = useState<LabItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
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

  // Fetch Labs from backend
  const fetchLabs = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await api.getLabs();
      if (res.labs) {
        setLabs(res.labs);
      }
    } catch (err) {
      console.error('Failed to fetch labs:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLabs();
  }, [fetchLabs]);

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
      <header className="sticky top-0 z-30 backdrop-blur-md bg-slate-950/85 border-b border-slate-800 px-4 sm:px-8 py-3.5 transition-colors shadow-md">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          {/* Brand Identity */}
          <div
            onClick={() => setViewMode('hub')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 group-hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all">
              <Radio className="w-5 h-5 animate-pulse text-cyan-400" />
            </div>
            <div>
              <div className="text-base font-extrabold tracking-wider text-white font-mono flex items-center gap-2">
                <span>IANT NETWORK ARCHITECT</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                  PHASE 1
                </span>
              </div>
              <div className="text-[11px] text-slate-400 font-mono">
                Campus Infrastructure • Subnet: <strong className="text-cyan-400">10.123.122.0/24</strong>
              </div>
            </div>
          </div>

          {/* Graphical View Selector Pills */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-slate-900 border border-slate-800 font-mono text-xs">
            <button
              onClick={() => setViewMode('hub')}
              className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
                viewMode === 'hub'
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>4-Line Central Map</span>
            </button>

            {labs.map((l) => (
              <button
                key={l.id}
                onClick={() => {
                  setActiveLabId(l.id);
                  setViewMode('topology');
                }}
                className={`px-3 py-1.5 rounded-xl transition-all ${
                  viewMode === 'topology' && activeLabId === l.id
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {l.name.split(':')[0]} ({l.pc_count} PCs)
              </button>
            ))}
          </div>

          {/* Right Status Badges & Controls */}
          <div className="flex items-center gap-3 font-mono text-xs">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px]">
              <span className="text-slate-400">Workstations:</span>
              <span className="font-bold text-white">{totalWorkstations} Total</span>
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

      {/* Main Workspace Area */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3 font-mono text-slate-400">
            <Radio className="w-8 h-8 text-cyan-400 animate-pulse" />
            <span>Loading IANT Network Infrastructure...</span>
          </div>
        ) : viewMode === 'hub' ? (
          /* VIEW 1: CENTRAL GRAPHICAL 4-LINE MAP */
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
          />
        ) : (
          /* VIEW 2: HORIZONTAL SWITCH-TO-PC GRAPHICAL TOPOLOGY */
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
