import React from 'react';
import type { NetworkData } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { ProgressBar } from '../components/ProgressBar';
import {
  Wifi,
  WifiOff,
  Globe,
  Radio,
  Server,
  Network as NetworkIcon,
  AlertTriangle,
} from 'lucide-react';

interface Props {
  data: NetworkData | null;
  loading: boolean;
  error: string | null;
  source: string;
}

export const NetworkPage: React.FC<Props> = ({
  data,
  loading,
  error,
  source,
}) => {
  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-10 h-10 border-3 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin" />
        <p className="text-sm text-slate-400 font-mono">Querying Windows network adapters and IP stack...</p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 space-y-3">
        <div className="flex items-center gap-2 font-semibold text-rose-400">
          <AlertTriangle className="w-5 h-5" />
          <span>Error reading network state</span>
        </div>
        <p className="text-sm font-mono">{error}</p>
      </div>
    );
  }

  if (!data) return null;

  const wifi = data.wifi_details;
  const reachability = data.internet_reachability;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <NetworkIcon className="w-6 h-6 text-cyan-400" />
            Network Topology & Adapter Telemetry
          </h2>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Source: <code className="text-cyan-300">{source}</code> • Real Windows local adapters only
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge
            status={data.is_wifi_connected ? 'available' : 'unavailable'}
            label={data.is_wifi_connected ? 'Wi-Fi Associated' : 'Wi-Fi Disconnected'}
          />
          <StatusBadge
            status={reachability.is_reachable ? 'available' : 'danger'}
            label={reachability.is_reachable ? 'Internet Reachable' : 'No Internet'}
          />
        </div>
      </div>

      {/* Row 1: Wi-Fi Radio Status & Independent Internet Reachability */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Wi-Fi Radio Card */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                {wifi.is_connected ? <Wifi className="w-5 h-5" /> : <WifiOff className="w-5 h-5 text-slate-400" />}
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">Wireless Interface (802.11)</h3>
                <p className="text-xs text-slate-400 font-mono">
                  {wifi.adapter_name || 'Wi-Fi Adapter'}
                </p>
              </div>
            </div>
            <StatusBadge
              status={wifi.is_connected ? 'available' : 'unavailable'}
              label={wifi.state || (wifi.is_connected ? 'Connected' : 'Disconnected')}
            />
          </div>

          {wifi.is_connected ? (
            <div className="space-y-4">
              {/* SSID & Signal */}
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-mono">Network Name (SSID)</span>
                  <span className="text-sm font-bold font-mono text-cyan-300">{wifi.ssid}</span>
                </div>
                {wifi.signal_percent !== null && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-400 font-mono">
                      <span>Signal Strength</span>
                      <span className="text-emerald-400 font-bold">{wifi.signal_percent}%</span>
                    </div>
                    <ProgressBar percent={wifi.signal_percent ?? 0} height="h-2" colorScheme="emerald" />
                  </div>
                )}
              </div>

              {/* Radio Details Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-slate-950/40 border border-slate-800">
                  <div className="text-slate-400">Radio Standard</div>
                  <div className="text-slate-200 font-semibold mt-0.5">{wifi.radio_type || '802.11'}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950/40 border border-slate-800">
                  <div className="text-slate-400">Security / Cipher</div>
                  <div className="text-slate-200 font-semibold mt-0.5">{wifi.authentication || 'WPA2'}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950/40 border border-slate-800">
                  <div className="text-slate-400">Channel</div>
                  <div className="text-slate-200 font-semibold mt-0.5">{wifi.channel ?? 'Auto'}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950/40 border border-slate-800">
                  <div className="text-slate-400">Receive Rate (RX)</div>
                  <div className="text-cyan-300 font-semibold mt-0.5">
                    {wifi.receive_rate_mbps ? `${wifi.receive_rate_mbps} Mbps` : 'N/A'}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950/40 border border-slate-800">
                  <div className="text-slate-400">Transmit Rate (TX)</div>
                  <div className="text-cyan-300 font-semibold mt-0.5">
                    {wifi.transmit_rate_mbps ? `${wifi.transmit_rate_mbps} Mbps` : 'N/A'}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950/40 border border-slate-800 truncate" title={wifi.bssid || ''}>
                  <div className="text-slate-400">BSSID (AP MAC)</div>
                  <div className="text-slate-200 font-semibold mt-0.5 truncate">{wifi.bssid || 'Hidden'}</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 rounded-xl bg-slate-950/40 border border-dashed border-slate-800 text-center space-y-2">
              <WifiOff className="w-8 h-8 text-slate-500 mx-auto" />
              <p className="text-sm font-semibold text-slate-300">Wi-Fi Disconnected</p>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                No active 802.11 wireless network association detected. Wired Ethernet or mobile hotspot may be in use.
              </p>
            </div>
          )}
        </div>

        {/* Independent Internet Reachability Card */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">Internet Reachability</h3>
                <p className="text-xs text-slate-400">Verified via independent outbound socket probe</p>
              </div>
            </div>
            <StatusBadge
              status={reachability.is_reachable ? 'available' : 'danger'}
              label={reachability.is_reachable ? 'Internet Online' : 'Unreachable'}
            />
          </div>

          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Probe Target:</span>
              <span className="font-bold text-slate-200">{reachability.target_probed}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Socket Latency:</span>
              <span className="font-bold text-cyan-300">
                {reachability.latency_ms !== null ? `${reachability.latency_ms} ms` : 'Timeout'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Probe Timestamp:</span>
              <span className="text-slate-400">
                {new Date(reachability.probe_timestamp).toLocaleTimeString()}
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-400">
              <span className="text-cyan-400 font-semibold">Note:</span> {reachability.note}
            </div>
          </div>

          {/* Active Local Addressing Overview */}
          <div className="space-y-2 pt-2 border-t border-slate-800/80 font-mono text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/40 border border-slate-800">
              <span className="text-slate-400">Active Adapter:</span>
              <span className="font-bold text-cyan-300">{data.active_adapter_name || 'None'}</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/40 border border-slate-800">
              <span className="text-slate-400">Hardware MAC:</span>
              <span className="font-bold text-slate-200">{data.active_mac_address || 'Unavailable'}</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/40 border border-slate-800">
              <span className="text-slate-400">Local IPv4:</span>
              <span className="font-bold text-emerald-300">{data.local_ipv4 || 'Unassigned'}</span>
            </div>
            {data.local_ipv6 && (
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/40 border border-slate-800 truncate">
                <span className="text-slate-400 shrink-0">Local IPv6:</span>
                <span className="font-bold text-slate-300 truncate ml-2" title={data.local_ipv6}>
                  {data.local_ipv6}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/40 border border-slate-800">
              <span className="text-slate-400">Default Gateway:</span>
              <span className="font-bold text-slate-200">{data.default_gateway || 'None'}</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/40 border border-slate-800">
              <span className="text-slate-400">DNS Servers:</span>
              <span className="font-bold text-slate-200">
                {data.dns_servers.length > 0 ? data.dns_servers.join(', ') : 'None'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: All Detected Local Adapters Table */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">Local Physical & Virtual Adapters</h3>
              <p className="text-xs text-slate-400">
                Actual local adapters queried from Windows hardware layer ({data.adapters.length} detected)
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Interface Name</th>
                <th className="py-3 px-4">Hardware MAC Address</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Link Speed</th>
                <th className="py-3 px-4">Active Route</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {data.adapters.map((ad, idx) => (
                <tr
                  key={idx}
                  className={`hover:bg-slate-800/40 transition-colors ${
                    ad.is_active ? 'bg-cyan-500/5' : ''
                  }`}
                >
                  <td className="py-3 px-4 font-bold text-slate-200 flex items-center gap-2">
                    {ad.is_wifi ? (
                      <Wifi className="w-3.5 h-3.5 text-cyan-400" />
                    ) : (
                      <Radio className="w-3.5 h-3.5 text-slate-400" />
                    )}
                    {ad.name}
                  </td>
                  <td className="py-3 px-4 text-cyan-300 font-semibold">
                    {ad.mac_address || 'N/A'}
                  </td>
                  <td className="py-3 px-4 text-slate-400 max-w-xs truncate" title={ad.description}>
                    {ad.description}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge
                      status={ad.status.toLowerCase() === 'up' ? 'available' : 'unavailable'}
                      label={ad.status}
                    />
                  </td>
                  <td className="py-3 px-4 text-slate-300">{ad.link_speed || 'N/A'}</td>
                  <td className="py-3 px-4">
                    {ad.is_active ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                        PRIMARY ROUTE
                      </span>
                    ) : (
                      <span className="text-slate-600">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
