import React from 'react';
import type { SecurityStatusData } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import {
  ShieldCheck,
  ShieldAlert,
  Flame,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  History,
  Info,
  Server,
  Lock,
} from 'lucide-react';

interface Props {
  data: SecurityStatusData | null;
  loading: boolean;
  error: string | null;
  source: string;
}

export const SecurityPage: React.FC<Props> = ({
  data,
  loading,
  error,
  source,
}) => {
  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-10 h-10 border-3 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin" />
        <p className="text-sm text-slate-400 font-mono">Querying Microsoft Defender, Firewall & Security Center...</p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 space-y-3">
        <div className="flex items-center gap-2 font-semibold text-rose-400">
          <AlertTriangle className="w-5 h-5" />
          <span>Error querying Windows security status</span>
        </div>
        <p className="text-sm font-mono">{error}</p>
      </div>
    );
  }

  if (!data) return null;

  const assessment = data.assessment;
  const defender = data.defender;
  const firewalls = data.firewall_profiles;
  const update = data.windows_update;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-cyan-400" />
            Windows Security & Endpoint Protection
          </h2>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Source: <code className="text-cyan-300">{source}</code> • Native Windows Security APIs
          </p>
        </div>
        <StatusBadge status={assessment.badge_variant} label={assessment.status_label} />
      </div>

      {/* Security Assessment Overview Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-cyan-950/30 border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {assessment.badge_variant === 'success' ? (
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
            ) : (
              <ShieldAlert className="w-6 h-6 text-amber-400" />
            )}
            <h3 className="text-lg font-bold text-white">
              Verified Endpoint Status: {assessment.status_label}
            </h3>
          </div>
          <StatusBadge status={assessment.badge_variant} label={assessment.badge_variant.toUpperCase()} />
        </div>

        {/* Observations Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs font-mono">
          {assessment.observations.map((obs, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-start gap-2.5"
            >
              {obs.startsWith('WARNING') ? (
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              )}
              <span className={obs.startsWith('WARNING') ? 'text-amber-200' : 'text-slate-200'}>
                {obs}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Row 1: Registered Antivirus & Microsoft Defender */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Microsoft Defender Panel */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">Microsoft Defender Engine</h3>
                <p className="text-xs text-slate-400 font-mono">
                  NIS Version: {defender.nis_signature_version || 'Built-in'}
                </p>
              </div>
            </div>
            <StatusBadge
              status={defender.antivirus_enabled ? 'available' : 'unavailable'}
              label={defender.antivirus_enabled ? 'Engine Active' : 'Engine Inactive'}
            />
          </div>

          <div className="space-y-2.5 font-mono text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/50 border border-slate-800">
              <span className="text-slate-400">Real-Time Protection:</span>
              <span className="font-bold flex items-center gap-1.5">
                {defender.realtime_protection_enabled ? (
                  <span className="text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Enabled
                  </span>
                ) : (
                  <span className="text-rose-400 flex items-center gap-1">
                    <XCircle className="w-3.5 h-3.5" /> Disabled
                  </span>
                )}
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/50 border border-slate-800">
              <span className="text-slate-400">Behavior Monitor:</span>
              <span className="font-bold">
                {defender.behavior_monitor_enabled ? (
                  <span className="text-emerald-400">Enabled</span>
                ) : (
                  <span className="text-amber-400">Disabled</span>
                )}
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/50 border border-slate-800">
              <span className="text-slate-400">Download & IOAV Scan:</span>
              <span className="font-bold">
                {defender.ioav_protection_enabled ? (
                  <span className="text-emerald-400">Enabled</span>
                ) : (
                  <span className="text-amber-400">Disabled</span>
                )}
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/50 border border-slate-800">
              <span className="text-slate-400">Antispyware Protection:</span>
              <span className="font-bold">
                {defender.antispyware_enabled ? (
                  <span className="text-emerald-400">Enabled</span>
                ) : (
                  <span className="text-amber-400">Disabled</span>
                )}
              </span>
            </div>

            {defender.signature_last_updated && (
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/50 border border-slate-800">
                <span className="text-slate-400">Signatures Updated:</span>
                <span className="text-slate-200">
                  {new Date(defender.signature_last_updated).toLocaleString()}
                </span>
              </div>
            )}

            {defender.quick_scan_end && (
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/50 border border-slate-800">
                <span className="text-slate-400">Last Quick Scan:</span>
                <span className="text-cyan-300 font-semibold">
                  {new Date(defender.quick_scan_end).toLocaleString()}
                </span>
              </div>
            )}

            {defender.service_notes && (
              <div className="p-2.5 rounded-lg bg-cyan-950/30 border border-cyan-800/40 text-[11px] text-cyan-200">
                <Info className="w-3.5 h-3.5 inline mr-1 text-cyan-400" />
                {defender.service_notes}
              </div>
            )}
          </div>
        </div>

        {/* Windows Firewall Profiles */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">Windows Firewall Profiles</h3>
                <p className="text-xs text-slate-400">Domain, Private, and Public perimeter states</p>
              </div>
            </div>
            <StatusBadge
              status={assessment.is_firewall_complete ? 'available' : 'danger'}
              label={assessment.is_firewall_complete ? 'All Enabled' : 'Incomplete'}
            />
          </div>

          <div className="space-y-3">
            {firewalls.map((fw, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800 flex items-center justify-between font-mono text-xs"
              >
                <div className="space-y-1">
                  <div className="font-bold text-slate-200 flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-cyan-400" />
                    {fw.name} Profile
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Default Inbound: <span className="text-slate-300 font-semibold">{fw.default_inbound_action}</span> • Outbound: <span className="text-slate-300 font-semibold">{fw.default_outbound_action}</span>
                  </div>
                </div>
                <StatusBadge
                  status={fw.enabled ? 'available' : 'danger'}
                  label={fw.enabled ? 'Enabled' : 'Disabled'}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Security Center Products & Windows Update */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Registered Antivirus Providers */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <Server className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">Registered Antivirus Products</h3>
                <p className="text-xs text-slate-400">Discovered from Windows SecurityCenter2 WMI namespace</p>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 font-mono text-xs">
            {data.antivirus_products.map((av, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800 flex items-center justify-between"
              >
                <div className="space-y-1">
                  <div className="font-bold text-slate-200">{av.display_name}</div>
                  <div className="text-[11px] text-slate-400 truncate max-w-xs" title={av.instance_guid || ''}>
                    GUID: {av.instance_guid || 'Built-in'}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge
                    status={av.is_active ? 'available' : 'unavailable'}
                    label={av.is_active ? 'Active' : 'Inactive'}
                  />
                  <StatusBadge
                    status={av.is_up_to_date ? 'available' : 'warning'}
                    label={av.is_up_to_date ? 'Up to Date' : 'Outdated'}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Windows Update & Hotfixes */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
                <History className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">Windows Update Service</h3>
                <p className="text-xs text-slate-400">Service state & recently applied security patches</p>
              </div>
            </div>
            <StatusBadge
              status={update.service_status === 'Running' ? 'available' : 'warning'}
              label={update.service_status}
            />
          </div>

          <div className="space-y-2.5 font-mono text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/50 border border-slate-800">
              <span className="text-slate-400">Update Service (wuauserv):</span>
              <span className="font-bold text-slate-200">
                {update.service_status} ({update.service_start_type})
              </span>
            </div>

            <div className="space-y-2 pt-1">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Recent Security Patches (Hotfixes)
              </div>
              <div className="space-y-1.5">
                {update.recent_hotfixes.map((hf, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-lg bg-slate-950/40 border border-slate-800 flex items-center justify-between"
                  >
                    <span className="font-bold text-cyan-300">{hf.hotfix_id}</span>
                    <span className="text-slate-400">{hf.description || 'Update'}</span>
                    <span className="text-slate-500">{hf.installed_on || 'Installed'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
