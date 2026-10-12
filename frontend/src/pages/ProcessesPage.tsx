import React, { useState } from 'react';
import type { ProcessListData } from '../types';
import { ProgressBar } from '../components/ProgressBar';
import {
  Activity,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ShieldAlert,
  AlertTriangle,
  User,
  Cpu,
  Database,
} from 'lucide-react';

interface Props {
  data: ProcessListData | null;
  loading: boolean;
  error: string | null;
  source: string;
  sortBy: string;
  order: string;
  search: string;
  onSortChange: (field: string) => void;
  onSearchChange: (query: string) => void;
}

export const ProcessesPage: React.FC<Props> = ({
  data,
  loading,
  error,
  source,
  sortBy,
  order,
  search,
  onSortChange,
  onSearchChange,
}) => {
  const [searchInput, setSearchInput] = useState(search);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchChange(searchInput);
  };

  const toMB = (bytes: number | null | undefined) => {
    if (!bytes) return 'N/A';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const renderSortIcon = (field: string) => {
    if (sortBy !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100" />;
    }
    return order === 'desc' ? (
      <ArrowDown className="w-3.5 h-3.5 text-cyan-400" />
    ) : (
      <ArrowUp className="w-3.5 h-3.5 text-cyan-400" />
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Activity className="w-6 h-6 text-cyan-400" />
            Active Windows Process Explorer
          </h2>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Source: <code className="text-cyan-300">{source}</code> • Read-only telemetry • Zero process injection
          </p>
        </div>

        {data && (
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700">
              Total: <strong className="text-white">{data.total_count}</strong>
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700">
              Displayed: <strong className="text-cyan-300">{data.returned_count}</strong>
            </span>
            {data.access_restricted_count > 0 && (
              <span className="px-3 py-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                {data.access_restricted_count} System Protected
              </span>
            )}
          </div>
        )}
      </div>

      {/* Search and Filters Bar */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3 shadow-md">
        <form onSubmit={handleSearchSubmit} className="flex-1 min-w-[260px] relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search processes by name (e.g. chrome, explorer, python)..."
            className="w-full pl-10 pr-24 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                onSearchChange('');
              }}
              className="absolute right-14 top-1/2 -translate-y-1/2 text-[11px] text-slate-400 hover:text-white"
            >
              Clear
            </button>
          )}
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded bg-cyan-600/30 hover:bg-cyan-600/50 text-cyan-300 border border-cyan-500/40 text-[11px] font-medium font-mono"
          >
            Filter
          </button>
        </form>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-slate-400">Quick Sort:</span>
          <button
            onClick={() => onSortChange('memory_percent')}
            className={`px-2.5 py-1 rounded border transition-colors ${
              sortBy === 'memory_percent'
                ? 'bg-purple-500/20 text-purple-300 border-purple-500/40 font-bold'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
            }`}
          >
            RAM %
          </button>
          <button
            onClick={() => onSortChange('cpu_percent')}
            className={`px-2.5 py-1 rounded border transition-colors ${
              sortBy === 'cpu_percent'
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 font-bold'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
            }`}
          >
            CPU %
          </button>
          <button
            onClick={() => onSortChange('name')}
            className={`px-2.5 py-1 rounded border transition-colors ${
              sortBy === 'name'
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-bold'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
            }`}
          >
            Name
          </button>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-mono flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading state */}
      {loading && !data && (
        <div className="flex flex-col items-center justify-center min-h-[30vh] gap-3">
          <div className="w-8 h-8 border-2 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin" />
          <p className="text-xs text-slate-400 font-mono">Enumerating running Windows processes...</p>
        </div>
      )}

      {/* Process Table */}
      {data && (
        <div className="p-4 sm:p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider select-none">
                  <th
                    onClick={() => onSortChange('pid')}
                    className="py-3 px-3 cursor-pointer hover:text-white group transition-colors"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>PID</span>
                      {renderSortIcon('pid')}
                    </div>
                  </th>
                  <th
                    onClick={() => onSortChange('name')}
                    className="py-3 px-3 cursor-pointer hover:text-white group transition-colors"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Process Name</span>
                      {renderSortIcon('name')}
                    </div>
                  </th>
                  <th
                    onClick={() => onSortChange('cpu_percent')}
                    className="py-3 px-3 cursor-pointer hover:text-white group transition-colors text-right"
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                      <span>CPU %</span>
                      {renderSortIcon('cpu_percent')}
                    </div>
                  </th>
                  <th
                    onClick={() => onSortChange('memory_percent')}
                    className="py-3 px-3 cursor-pointer hover:text-white group transition-colors min-w-[150px]"
                  >
                    <div className="flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5 text-purple-400" />
                      <span>RAM %</span>
                      {renderSortIcon('memory_percent')}
                    </div>
                  </th>
                  <th className="py-3 px-3">Resident Memory</th>
                  <th className="py-3 px-3">User / Account</th>
                  <th className="py-3 px-3">State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {data.processes.map((p) => (
                  <tr key={p.pid} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-3 text-slate-400 font-bold">
                      {p.pid}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-100 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                      <span className="truncate max-w-[220px]" title={p.name}>
                        {p.name}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-cyan-300">
                      {p.cpu_percent > 0 ? `${p.cpu_percent.toFixed(1)}%` : '0.0%'}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-purple-300 w-12 text-right">
                          {p.memory_percent.toFixed(2)}%
                        </span>
                        <div className="w-20 hidden sm:block">
                          <ProgressBar percent={p.memory_percent * 5} height="h-1.5" colorScheme="auto" />
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-slate-300">
                      {toMB(p.memory_bytes)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-400 truncate max-w-[180px]" title={p.username || 'System Protected'}>
                      {p.username ? (
                        <span className="flex items-center gap-1 truncate">
                          <User className="w-3 h-3 text-slate-500 shrink-0" />
                          <span className="truncate">{p.username.split('\\').pop()}</span>
                        </span>
                      ) : (
                        <span className="text-slate-600 italic">SYSTEM</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700 uppercase">
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
