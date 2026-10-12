import React from 'react';
import type { OverviewData } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { ProgressBar } from '../components/ProgressBar';
import {
  Cpu,
  Database,
  HardDrive,
  BatteryCharging,
  Battery,
  Wifi,
  ShieldCheck,
  AlertTriangle,
  Info,
  Clock,
  Laptop,
} from 'lucide-react';

interface Props {
  data: OverviewData | null;
  loading: boolean;
  error: string | null;
  onNavigate: (tab: 'system' | 'network' | 'processes' | 'security') => void;
}

export const OverviewPage: React.FC<Props> = ({
  data,
  loading,
  error,
  onNavigate,
}) => {
  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-10 h-10 border-3 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin" />
        <p className="text-sm text-slate-400 font-mono">Querying real system metrics...</p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 space-y-3">
        <div className="flex items-center gap-2 font-semibold text-rose-400">
          <AlertTriangle className="w-5 h-5" />
          <span>Failed to retrieve system overview</span>
        </div>
        <p className="text-sm font-mono">{error}</p>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      {/* Top Banner / Device Identity */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-cyan-950/40 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-cyan-500/5 blur-3xl pointer-events-none" />
        <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-widest text-cyan-400 font-mono font-semibold">
                Device Summary
              </span>
              <StatusBadge status={data.security_badge} label={data.security_label} />
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
              <Laptop className="w-6 h-6 text-cyan-400" />
              {data.hostname}
            </h2>
            <p className="text-sm text-slate-400">
              {data.os_name} • {data.os_version}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center gap-3">
              <Clock className="w-5 h-5 text-cyan-400" />
              <div>
                <div className="text-[11px] text-slate-400 font-medium">System Uptime</div>
                <div className="text-sm font-mono font-bold text-slate-100">{data.uptime_formatted}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Real Active System Alerts (if any) */}
      {data.alerts && data.alerts.length > 0 && (
        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">
            Active System Observations ({data.alerts.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.alerts.map((alert, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-xl border flex items-start gap-3 transition-colors ${
                  alert.level === 'danger'
                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                    : alert.level === 'warning'
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                    : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-200'
                }`}
              >
                {alert.level === 'danger' ? (
                  <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                ) : alert.level === 'warning' ? (
                  <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                ) : (
                  <Info className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="text-sm font-semibold">{alert.title}</div>
                  <div className="text-xs opacity-90 mt-0.5">{alert.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Grid of 6 Key Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* CPU Card */}
        <div
          onClick={() => onNavigate('system')}
          className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 transition-all cursor-pointer group shadow-lg"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">CPU Utilization</span>
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 group-hover:scale-110 transition-transform">
              <Cpu className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-bold font-mono text-white mb-2">
            {data.cpu_percent.toFixed(1)}%
          </div>
          <ProgressBar percent={data.cpu_percent} />
          <div className="mt-3 text-xs text-slate-400 flex items-center justify-between">
            <span>Overall processor load</span>
            <span className="text-cyan-400 group-hover:translate-x-1 transition-transform">Details →</span>
          </div>
        </div>

        {/* RAM Card */}
        <div
          onClick={() => onNavigate('system')}
          className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 transition-all cursor-pointer group shadow-lg"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Memory (RAM)</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 group-hover:scale-110 transition-transform">
              <Database className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-bold font-mono text-white mb-2">
            {data.memory_percent.toFixed(1)}%
          </div>
          <ProgressBar percent={data.memory_percent} />
          <div className="mt-3 text-xs text-slate-400 flex items-center justify-between">
            <span>Physical RAM usage</span>
            <span className="text-cyan-400 group-hover:translate-x-1 transition-transform">Details →</span>
          </div>
        </div>

        {/* Primary Storage Card */}
        <div
          onClick={() => onNavigate('system')}
          className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 transition-all cursor-pointer group shadow-lg"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">System Drive (C:)</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 group-hover:scale-110 transition-transform">
              <HardDrive className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-bold font-mono text-white mb-2">
            {data.primary_disk_percent != null ? `${data.primary_disk_percent.toFixed(1)}%` : 'N/A'}
          </div>
          <ProgressBar percent={data.primary_disk_percent || 0} />
          <div className="mt-3 text-xs text-slate-400 flex items-center justify-between">
            <span>System storage capacity</span>
            <span className="text-cyan-400 group-hover:translate-x-1 transition-transform">Details →</span>
          </div>
        </div>

        {/* Network & Wi-Fi Card */}
        <div
          onClick={() => onNavigate('network')}
          className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 transition-all cursor-pointer group shadow-lg"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Active Network</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition-transform">
              <Wifi className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-1 mb-2">
            <div className="text-xl font-bold text-white truncate font-mono">
              {data.is_wifi_connected ? (data.wifi_ssid || 'Wi-Fi Connected') : (data.active_adapter_name || 'No Active Link')}
            </div>
            <div className="text-xs font-mono text-slate-400">
              IP: {data.local_ipv4 || 'Unassigned'}
            </div>
          </div>
          <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
            <StatusBadge
              status={data.is_internet_reachable ? 'available' : 'unavailable'}
              label={data.is_internet_reachable ? 'Internet Reachable' : 'Offline'}
            />
            <span className="text-cyan-400 ml-auto text-xs group-hover:translate-x-1 transition-transform">Details →</span>
          </div>
        </div>

        {/* Battery / Power Card */}
        <div
          onClick={() => onNavigate('system')}
          className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 transition-all cursor-pointer group shadow-lg"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Power & Battery</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 group-hover:scale-110 transition-transform">
              {data.battery_plugged ? <BatteryCharging className="w-4 h-4" /> : <Battery className="w-4 h-4" />}
            </div>
          </div>
          <div className="text-3xl font-bold font-mono text-white mb-2">
            {data.battery_percent != null ? `${data.battery_percent}%` : 'Desktop / AC'}
          </div>
          {data.battery_percent != null && (
            <ProgressBar percent={data.battery_percent} colorScheme="emerald" />
          )}
          <div className="mt-3 text-xs text-slate-400 flex items-center justify-between">
            <span>{data.battery_plugged ? 'AC Connected (Charging/Charged)' : 'Running on Battery'}</span>
            <span className="text-cyan-400 group-hover:translate-x-1 transition-transform">Details →</span>
          </div>
        </div>

        {/* Windows Security Card */}
        <div
          onClick={() => onNavigate('security')}
          className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 transition-all cursor-pointer group shadow-lg"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Protection Status</span>
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-1 mb-2">
            <div className="text-base font-bold text-white truncate">
              {data.antivirus_name || 'Windows Defender'}
            </div>
            <div className="text-xs text-slate-400">
              Firewall: {data.firewall_all_enabled ? 'All Profiles Active' : 'Profiles Incomplete'}
            </div>
          </div>
          <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
            <StatusBadge status={data.security_badge} label={data.security_label} />
            <span className="text-cyan-400 ml-auto text-xs group-hover:translate-x-1 transition-transform">Details →</span>
          </div>
        </div>
      </div>
    </div>
  );
};
