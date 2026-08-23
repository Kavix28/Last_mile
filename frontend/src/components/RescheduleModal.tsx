import React, { useState } from 'react';
import { orderClient } from '../api/orderClient';
import { Calendar, X, AlertCircle } from 'lucide-react';

interface RescheduleModalProps {
  orderId: number;
  trackingNumber: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const RescheduleModal: React.FC<RescheduleModalProps> = ({
  orderId,
  trackingNumber,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDateStr = tomorrow.toISOString().split('T')[0];

  const [requestedDate, setRequestedDate] = useState<string>(defaultDateStr);
  const [requestedTimeWindow, setRequestedTimeWindow] = useState<string>('09:00 - 12:00');
  const [customerNote, setCustomerNote] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await orderClient.reschedule(orderId, {
        requestedDate,
        requestedTimeWindow,
        customerNote: customerNote.trim() || undefined,
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldClass = "w-full px-3 py-2 rounded-md bg-white border border-slate-300 text-slate-900 text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none placeholder-slate-400";
  const labelClass = "block text-xs font-medium text-slate-700 mb-1";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40">
      <div className="bg-white border border-slate-200 rounded-lg w-full max-w-md p-5 shadow-lg relative space-y-4">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-50 border border-amber-200 text-amber-700 rounded-md">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Reschedule Delivery Attempt</h3>
            <p className="text-xs text-slate-500 font-mono">Tracking #{trackingNumber}</p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className={labelClass}>
              Preferred Delivery Date
            </label>
            <input
              type="date"
              required
              min={new Date().toISOString().split('T')[0]}
              value={requestedDate}
              onChange={(e) => setRequestedDate(e.target.value)}
              className={fieldClass + " font-mono"}
            />
          </div>

          <div>
            <label className={labelClass}>
              Preferred Time Window
            </label>
            <select
              value={requestedTimeWindow}
              onChange={(e) => setRequestedTimeWindow(e.target.value)}
              className={fieldClass}
            >
              <option value="09:00 - 12:00">Morning (09:00 - 12:00)</option>
              <option value="12:00 - 15:00">Afternoon (12:00 - 15:00)</option>
              <option value="15:00 - 18:00">Late Afternoon (15:00 - 18:00)</option>
              <option value="18:00 - 21:00">Evening (18:00 - 21:00)</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>
              Customer Instructions / Remarks (Optional)
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Ring doorbell, leave package with security gate..."
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              className={fieldClass + " resize-none"}
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-medium rounded-md bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-md bg-slate-900 hover:bg-slate-800 text-white transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting...' : 'Confirm Reschedule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

