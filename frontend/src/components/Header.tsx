import React from 'react';
import { RefreshCw, Wifi, WifiOff, Sun, Moon, Laptop, ShieldCheck } from 'lucide-react';

interface Props {
  hostname?: string;
  osName?: string;
  isInternetReachable?: boolean;
  isRefreshing: boolean;
  autoRefreshInterval: number;
  setAutoRefreshInterval: (interval: number) => void;
  onManualRefresh: () => void;
  lastUpdated: string | null;
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  isElevatedAdmin?: boolean;
}

export const Header: React.FC<Props> = ({
  hostname = 'Windows Laptop',
  osName = 'Windows',
  isInternetReachable = false,
  isRefreshing,
  autoRefreshInterval,
  setAutoRefreshInterval,
  onManualRefresh,
  lastUpdated,
  isDarkMode,
  setIsDarkMode,
  isElevatedAdmin = false,
}) => {
  const formattedTime = lastUpdated
    ? new Date(lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : '--:--:--';

  return (
    <header className="sticky top-0 z-20 backdrop-blur-md bg-slate-900/80 dark:bg-slate-950/80 border-b border-slate-800 px-4 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4 transition-colors">
      {/* Device Info */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
          <Laptop className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-semibold text-slate-100 tracking-wide font-mono">
              {hostname}
            </h1>
            <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
              {osName}
            </span>
            {isElevatedAdmin ? (
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> ADMIN
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-800/80 text-slate-400 border border-slate-700">
                USER MODE
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-400">
            {isInternetReachable ? (
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <Wifi className="w-3.5 h-3.5" /> Internet Online
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-rose-400">
                <span className="w-2 h-2 rounded-full bg-rose-400" />
                <WifiOff className="w-3.5 h-3.5" /> Internet Disconnected
              </span>
            )}
            <span className="text-slate-600">•</span>
            <span>Last poll: <span className="font-mono text-slate-300">{formattedTime}</span></span>
          </div>
        </div>
      </div>

      {/* Controls & Actions */}
      <div className="flex items-center gap-2.5">
        {/* Auto-refresh interval selector */}
        <div className="flex items-center rounded-lg bg-slate-800/80 border border-slate-700/80 p-0.5 text-xs">
          <span className="px-2 text-slate-400 font-medium hidden sm:inline">Poll:</span>
          <button
            onClick={() => setAutoRefreshInterval(3000)}
            className={`px-2.5 py-1 rounded-md font-medium transition-all ${
              autoRefreshInterval === 3000
                ? 'bg-cyan-500 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            3s
          </button>
          <button
            onClick={() => setAutoRefreshInterval(5000)}
            className={`px-2.5 py-1 rounded-md font-medium transition-all ${
              autoRefreshInterval === 5000
                ? 'bg-cyan-500 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            5s
          </button>
          <button
            onClick={() => setAutoRefreshInterval(0)}
            className={`px-2 py-1 rounded-md font-medium transition-all ${
              autoRefreshInterval === 0
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Paused
          </button>
        </div>

        {/* Manual Refresh Button */}
        <button
          onClick={onManualRefresh}
          disabled={isRefreshing}
          title="Manual Refresh"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 active:scale-95 text-cyan-300 border border-cyan-500/30 text-xs font-medium transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-cyan-400' : ''}`} />
          <span className="hidden sm:inline">Refresh</span>
        </button>

        {/* Dark/Light toggle */}
        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-300 transition-colors"
        >
          {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-cyan-300" />}
        </button>
      </div>
    </header>
  );
};
