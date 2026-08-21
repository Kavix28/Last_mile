import React from 'react';
import { OrderStatus } from '../api/orderClient';

interface StatusBadgeProps {
  status: OrderStatus;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const getStyle = (st: OrderStatus) => {
    switch (st) {
      case 'CREATED':
        return 'bg-slate-800 text-slate-300 border-slate-700';
      case 'CONFIRMED':
        return 'bg-blue-950 text-blue-300 border-blue-800';
      case 'ASSIGNED':
        return 'bg-indigo-950 text-indigo-300 border-indigo-800';
      case 'PICKED_UP':
        return 'bg-purple-950 text-purple-300 border-purple-800';
      case 'IN_TRANSIT':
        return 'bg-cyan-950 text-cyan-300 border-cyan-800';
      case 'OUT_FOR_DELIVERY':
        return 'bg-amber-950 text-amber-300 border-amber-800 animate-pulse';
      case 'DELIVERED':
        return 'bg-emerald-950 text-emerald-300 border-emerald-800';
      case 'FAILED':
        return 'bg-rose-950 text-rose-300 border-rose-800';
      case 'RESCHEDULED':
        return 'bg-orange-950 text-orange-300 border-orange-800';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  const formatText = (st: string) => st.replace(/_/g, ' ');

  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : size === 'lg' ? 'px-3 py-1 text-sm font-semibold' : 'px-2.5 py-1 text-xs font-medium';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border ${getStyle(status)} ${sizeClasses} uppercase tracking-wider`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
      {formatText(status)}
    </span>
  );
};
