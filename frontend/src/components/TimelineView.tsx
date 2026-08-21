import React from 'react';
import { TrackingEventResponse } from '../api/orderClient';
import { StatusBadge } from './StatusBadge';
import { Clock, User, FileText, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';

interface TimelineViewProps {
  events: TrackingEventResponse[];
}

export const TimelineView: React.FC<TimelineViewProps> = ({ events }) => {
  if (!events || events.length === 0) {
    return (
      <div className="p-8 text-center text-slate-500 text-sm">
        No tracking timeline events recorded yet.
      </div>
    );
  }

  return (
    <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
      {events.map((event, idx) => (
        <div key={event.id || idx} className="relative group">
          {/* Node Icon */}
          <div className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] font-bold ${
            event.newStatus === 'DELIVERED'
              ? 'bg-emerald-950 border-emerald-500 text-emerald-400'
              : event.newStatus === 'FAILED'
              ? 'bg-rose-950 border-rose-500 text-rose-400'
              : 'bg-slate-900 border-sky-500 text-sky-400'
          }`}>
            {idx + 1}
          </div>

          <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 shadow-sm hover:border-slate-700 transition-colors">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                {event.previousStatus && (
                  <>
                    <StatusBadge status={event.previousStatus} size="sm" />
                    <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
                  </>
                )}
                <StatusBadge status={event.newStatus} size="sm" />
              </div>

              <div className="flex items-center gap-1 text-xs text-slate-400 font-mono">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                {new Date(event.timestamp).toLocaleString()}
              </div>
            </div>

            {event.reason && (
              <div className="text-xs text-slate-300 mt-2 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80 flex items-start gap-2">
                <FileText className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-200">Note / Reason: </span>
                  {event.reason}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2.5 pt-2 border-t border-slate-800/60">
              <span className="flex items-center gap-1">
                <User className="w-3 h-3 text-slate-600" />
                Actor: ID #{event.actorId} ({event.actorRole})
              </span>
              {event.metadata && (
                <span className="font-mono text-slate-400 truncate max-w-[200px]">
                  {event.metadata}
                </span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
