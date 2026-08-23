import React from 'react';
import { OrderStatus } from '../api/orderClient';

interface StatusBadgeProps {
  status: OrderStatus;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const getStyle = (st: OrderStatus) => {
    switch (st) {
      case 'CREATED':
        return 'bg-slate-900 text-slate-400 border-slate-700/60';
      case 'CONFIRMED':
        return 'bg-sky-950/60 text-sky-300 border-sky-800/60';
      case 'ASSIGNED':
        return 'bg-indigo-950/60 text-indigo-300 border-indigo-800/60';
      case 'PICKED_UP':
        return 'bg-purple-950/60 text-purple-300 border-purple-800/60';
      case 'IN_TRANSIT':
        return 'bg-cyan-950/60 text-cyan-300 border-cyan-800/60';
      case 'OUT_FOR_DELIVERY':
        return 'bg-amber-950/60 text-amber-300 border-amber-800/60';
      case 'DELIVERED':
        return 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60';
      case 'FAILED':
        return 'bg-rose-950/60 text-rose-300 border-rose-800/60';
      case 'RESCHEDULED':
        return 'bg-orange-950/60 text-orange-300 border-orange-800/60';
      default:
        return 'bg-slate-900 text-slate-400 border-slate-800';
    }
  };

  const getDotColor = (st: OrderStatus) => {
    switch (st) {
      case 'DELIVERED': return 'bg-emerald-400';
      case 'OUT_FOR_DELIVERY':
      case 'IN_TRANSIT': return 'bg-amber-400';
      case 'FAILED': return 'bg-rose-400';
      case 'CONFIRMED':
      case 'ASSIGNED': return 'bg-sky-400';
      default: return 'bg-slate-400';
    }
  };

  const formatText = (st: string) => st.replace(/_/g, ' ');
  const pyClass = size === 'sm' ? 'py-0.5 px-2 text-[10px]' : 'py-1 px-2.5 text-[11px]';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border font-mono font-medium ${getStyle(status)} ${pyClass}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${getDotColor(status)} shrink-0`}></span>
      <span>{formatText(status)}</span>
    </span>
  );
};

