import React from 'react';
import type { DataStatus } from '../types';
import { CheckCircle2, AlertTriangle, XCircle, ShieldAlert, HelpCircle } from 'lucide-react';

interface Props {
  status: DataStatus | string;
  label?: string;
  className?: string;
}

export const StatusBadge: React.FC<Props> = ({ status, label, className = '' }) => {
  const norm = status.toLowerCase();

  if (norm === 'available' || norm === 'success' || norm === 'up' || norm === 'connected') {
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 ${className}`}>
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
        {label || (norm === 'available' ? 'Available' : norm)}
      </span>
    );
  }

  if (norm === 'permission_denied' || norm === 'warning') {
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 ${className}`}>
        <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
        {label || (norm === 'permission_denied' ? 'Permission Required' : 'Warning')}
      </span>
    );
  }

  if (norm === 'unavailable' || norm === 'disconnected') {
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-500/10 text-slate-400 border border-slate-500/20 ${className}`}>
        <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
        {label || (norm === 'unavailable' ? 'Unavailable' : 'Disconnected')}
      </span>
    );
  }

  if (norm === 'danger' || norm === 'error') {
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20 ${className}`}>
        <XCircle className="w-3.5 h-3.5 text-rose-400" />
        {label || (norm === 'danger' ? 'Critical' : 'Error')}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700 ${className}`}>
      <ShieldAlert className="w-3.5 h-3.5 text-slate-400" />
      {label || status}
    </span>
  );
};
