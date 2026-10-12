import React from 'react';
import type { SystemMetricsData } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { ProgressBar } from '../components/ProgressBar';
import {
  Cpu,
  Database,
  HardDrive,
  BatteryCharging,
  Battery,
  Clock,
  Layers,
  Activity,
  AlertTriangle,
} from 'lucide-react';

interface Props {
  data: SystemMetricsData | null;
  loading: boolean;
  error: string | null;
  source: string;
}

export const SystemPage: React.FC<Props> = ({
  data,
  loading,
  error,
  source,
}) => {
  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-10 h-10 border-3 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin" />
        <p className="text-sm text-slate-400 font-mono">Sampling live CPU and memory metrics...</p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 space-y-3">
        <div className="flex items-center gap-2 font-semibold text-rose-400">
          <AlertTriangle className="w-5 h-5" />
          <span>Error reading system performance</span>
        </div>
        <p className="text-sm font-mono">{error}</p>
      </div>
    );
  }

  if (!data) return null;

  const toGB = (bytes: number) => (bytes / (1024 ** 3)).toFixed(2);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Activity className="w-6 h-6 text-cyan-400" />
            Task Manager & Live System Metrics
          </h2>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Source: <code className="text-cyan-300">{source}</code> • Host: {data.hostname} ({data.architecture})
          </p>
        </div>
        <StatusBadge status="available" label="Live Telemetry" />
      </div>

      {/* Row 1: CPU & RAM Core Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CPU Panel */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">Central Processing Unit</h3>
                <p className="text-xs text-slate-400">
                  {data.cpu.logical_cores} Logical Cores {data.cpu.physical_cores ? `(${data.cpu.physical_cores} Physical)` : ''}
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-3xl font-bold font-mono text-cyan-300">
                {data.cpu.overall_percent.toFixed(1)}%
              </span>
            </div>
          </div>

          <ProgressBar percent={data.cpu.overall_percent} height="h-3" />

          {/* CPU Frequency & Cores Stats */}
          <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 text-center font-mono">
            <div>
              <div className="text-[11px] text-slate-400">Frequency</div>
              <div className="text-sm font-bold text-slate-200 mt-0.5">
                {data.cpu.frequency_current_mhz ? `${data.cpu.frequency_current_mhz.toFixed(0)} MHz` : 'Dynamic'}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Logical Cores</div>
              <div className="text-sm font-bold text-slate-200 mt-0.5">{data.cpu.logical_cores}</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Physical Cores</div>
              <div className="text-sm font-bold text-slate-200 mt-0.5">{data.cpu.physical_cores ?? 'N/A'}</div>
            </div>
          </div>

          {/* Per-Core Breakdown Grid */}
          <div className="space-y-2 pt-2 border-t border-slate-800/80">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">
              Individual Core Utilization
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {data.cpu.per_cpu_percent.map((corePct, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-lg bg-slate-950/40 border border-slate-800/80 flex flex-col gap-1"
                >
                  <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                    <span>CPU {idx}</span>
                    <span className="text-cyan-300 font-semibold">{corePct.toFixed(0)}%</span>
                  </div>
                  <ProgressBar percent={corePct} height="h-1.5" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Memory Panel */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">Physical Memory (RAM)</h3>
                <p className="text-xs text-slate-400">
                  Total Installed: {toGB(data.memory.total_bytes)} GB
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-3xl font-bold font-mono text-purple-300">
                {data.memory.percent.toFixed(1)}%
              </span>
            </div>
          </div>

          <ProgressBar percent={data.memory.percent} height="h-3" colorScheme="auto" />

          {/* RAM Breakdown Grid */}
          <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 text-center font-mono">
            <div>
              <div className="text-[11px] text-slate-400">In Use</div>
              <div className="text-sm font-bold text-slate-200 mt-0.5">
                {toGB(data.memory.used_bytes)} GB
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Available</div>
              <div className="text-sm font-bold text-slate-200 mt-0.5">
                {toGB(data.memory.available_bytes)} GB
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Free</div>
              <div className="text-sm font-bold text-slate-200 mt-0.5">
                {toGB(data.memory.free_bytes)} GB
              </div>
            </div>
          </div>

          {/* Swap / Pagefile Memory */}
          <div className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-800/80 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-300 flex items-center gap-1.5 font-mono">
                <Layers className="w-3.5 h-3.5 text-purple-400" /> Windows Pagefile / Swap
              </span>
              <span className="font-mono text-slate-400">
                {toGB(data.memory.swap_used_bytes)} / {toGB(data.memory.swap_total_bytes)} GB ({data.memory.swap_percent.toFixed(1)}%)
              </span>
            </div>
            <ProgressBar percent={data.memory.swap_percent} height="h-2" colorScheme="auto" />
          </div>
        </div>
      </div>

      {/* Row 2: Disk Partitions & Storage */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">Local Disk Partitions</h3>
              <p className="text-xs text-slate-400">Capacity, usage, and filesystem parameters</p>
            </div>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {data.disks.length} Volume{data.disks.length !== 1 ? 's' : ''} detected
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.disks.map((disk, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-slate-950/50 border border-slate-800 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold font-mono text-cyan-300 px-2 py-0.5 rounded bg-cyan-950/50 border border-cyan-800/60">
                    {disk.device}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    FS: {disk.fstype || 'Unknown'}
                  </span>
                </div>
                {disk.accessible ? (
                  <span className="text-xs font-mono font-bold text-slate-200">
                    {disk.percent != null ? `${disk.percent.toFixed(1)}% Used` : 'N/A'}
                  </span>
                ) : (
                  <span className="text-xs font-mono text-amber-400">Inaccessible</span>
                )}
              </div>

              {disk.accessible && disk.percent != null && (
                <ProgressBar percent={disk.percent} height="h-2.5" />
              )}

              {disk.accessible && disk.total_bytes ? (
                <div className="flex items-center justify-between text-xs text-slate-400 font-mono pt-1">
                  <span>Used: {toGB(disk.used_bytes || 0)} GB</span>
                  <span>Free: {toGB(disk.free_bytes || 0)} GB</span>
                  <span className="text-slate-300">Total: {toGB(disk.total_bytes)} GB</span>
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">
                  {disk.error || 'Disk statistics not accessible'}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Row 3: Battery & Power + System Uptime */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Battery & Power */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {data.battery.power_plugged ? <BatteryCharging className="w-5 h-5" /> : <Battery className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">Laptop Battery & Power</h3>
                <p className="text-xs text-slate-400">Power telemetry from Windows ACPI</p>
              </div>
            </div>
            <StatusBadge
              status={data.battery.has_battery ? 'available' : 'unavailable'}
              label={data.battery.has_battery ? 'Battery Present' : 'AC Only'}
            />
          </div>

          {data.battery.has_battery ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Current Charge</span>
                <span className="text-2xl font-bold font-mono text-emerald-300">
                  {data.battery.percent !== null ? `${data.battery.percent}%` : 'Unknown'}
                </span>
              </div>
              <ProgressBar percent={data.battery.percent || 0} height="h-3" colorScheme="emerald" />
              <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
                <span>Power State:</span>
                <span className="font-semibold font-mono text-emerald-400">
                  {data.battery.status_text}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic">
              No battery detected on this system (standard desktop or virtual host).
            </p>
          )}
        </div>

        {/* Uptime & OS Specs */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">System Uptime & Platform</h3>
                <p className="text-xs text-slate-400">System boot and kernel lifecycle</p>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 font-mono text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/50 border border-slate-800">
              <span className="text-slate-400">Active Uptime:</span>
              <span className="font-bold text-cyan-300">{data.uptime_formatted}</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/50 border border-slate-800">
              <span className="text-slate-400">Boot Time (UTC):</span>
              <span className="text-slate-200">
                {new Date(data.boot_time_utc).toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/50 border border-slate-800">
              <span className="text-slate-400">OS Release:</span>
              <span className="text-slate-200 truncate max-w-[200px]" title={data.os_version}>
                {data.os_name} {data.os_version}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
