import React from 'react';

interface Props {
  percent: number;
  height?: string;
  showLabel?: boolean;
  colorScheme?: 'auto' | 'cyan' | 'emerald' | 'amber' | 'rose';
  className?: string;
}

export const ProgressBar: React.FC<Props> = ({
  percent,
  height = 'h-2',
  showLabel = false,
  colorScheme = 'auto',
  className = '',
}) => {
  const clamped = Math.min(100, Math.max(0, percent));

  let barColor = 'bg-cyan-500';
  if (colorScheme === 'auto') {
    if (clamped >= 90) {
      barColor = 'bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.5)]';
    } else if (clamped >= 75) {
      barColor = 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.4)]';
    } else {
      barColor = 'bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.3)]';
    }
  } else if (colorScheme === 'emerald') {
    barColor = 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.3)]';
  } else if (colorScheme === 'rose') {
    barColor = 'bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.5)]';
  } else if (colorScheme === 'amber') {
    barColor = 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.4)]';
  } else {
    barColor = 'bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.3)]';
  }

  return (
    <div className={`w-full ${className}`}>
      {showLabel && (
        <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
          <span>Utilization</span>
          <span className="font-mono font-medium text-slate-200">{clamped.toFixed(1)}%</span>
        </div>
      )}
      <div className={`w-full bg-slate-800/80 rounded-full overflow-hidden border border-slate-700/50 ${height}`}>
        <div
          className={`${height} ${barColor} transition-all duration-500 ease-out rounded-full`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
};
