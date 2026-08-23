import React from 'react';
import { TrackingEventResponse } from '../api/orderClient';
import { StatusBadge } from './StatusBadge';
import { Clock, User, FileText, ArrowRight } from 'lucide-react';

interface TimelineViewProps {
  events: TrackingEventResponse[];
}

export const TimelineView: React.FC<TimelineViewProps> = ({ events }) => {
  if (!events || events.length === 0) {
    return (
      <div className="p-8 text-center text-slate-500 text-xs">
        No tracking timeline events recorded yet.
      </div>
    );
  }

  return (
    <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
      {events.map((event, idx) => (
        <div key={event.id || idx} className="relative group">
          {/* Timeline Node Marker */}
          <div className={`absolute -left-6 top-1 w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] font-bold font-mono ${
            event.newStatus === 'DELIVERED'
              ? 'bg-white border-emerald-600 text-emerald-700'
              : event.newStatus === 'FAILED'
              ? 'bg-white border-rose-600 text-rose-700'
              : 'bg-white border-blue-600 text-blue-700'
          }`}>
            {idx + 1}
          </div>

          <div className="bg-slate-50/80 p-3.5 rounded-md border border-slate-200 hover:border-slate-300 transition-colors">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                {event.previousStatus && (
                  <>
                    <StatusBadge status={event.previousStatus} size="sm" />
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </>
                )}
                <StatusBadge status={event.newStatus} size="sm" />
              </div>

              <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>{new Date(event.timestamp).toLocaleString()}</span>
              </div>
            </div>

            {event.reason && (
              <div className="text-xs text-slate-700 mt-2 bg-white p-2.5 rounded border border-slate-200 flex items-start gap-2">
                <FileText className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-900">Reason / Operational Note: </span>
                  {event.reason}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2.5 pt-2 border-t border-slate-200">
              <span className="flex items-center gap-1 font-mono">
                <User className="w-3 h-3 text-slate-400" />
                Actor: ID #{event.actorId} ({event.actorRole})
              </span>
              {event.metadata && (
                <span className="font-mono text-slate-500 truncate max-w-[200px]">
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

