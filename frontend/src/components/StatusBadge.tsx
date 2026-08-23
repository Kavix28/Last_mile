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
        return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'CONFIRMED':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'ASSIGNED':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'PICKED_UP':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'IN_TRANSIT':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'OUT_FOR_DELIVERY':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'DELIVERED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'FAILED':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'RESCHEDULED':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getDotColor = (st: OrderStatus) => {
    switch (st) {
      case 'DELIVERED': return 'bg-emerald-600';
      case 'OUT_FOR_DELIVERY': return 'bg-amber-600';
      case 'IN_TRANSIT': return 'bg-blue-600';
      case 'FAILED': return 'bg-rose-600';
      case 'CONFIRMED': return 'bg-blue-500';
      case 'ASSIGNED': return 'bg-indigo-600';
      case 'PICKED_UP': return 'bg-purple-600';
      case 'RESCHEDULED': return 'bg-orange-600';
      default: return 'bg-slate-400';
    }
  };

  const formatText = (st: string) => st.replace(/_/g, ' ');
  const pyClass = size === 'sm' ? 'py-0.5 px-2 text-[10px]' : 'py-0.5 px-2.5 text-[11px]';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded border font-mono font-medium whitespace-nowrap ${getStyle(status)} ${pyClass}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${getDotColor(status)} shrink-0`}></span>
      <span>{formatText(status)}</span>
    </span>
  );
};



