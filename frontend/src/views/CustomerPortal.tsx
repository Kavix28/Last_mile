import React, { useState, useEffect } from 'react';
import { orderClient, OrderResponse, TrackingEventResponse } from '../api/orderClient';
import { pricingClient, QuoteResponse } from '../api/pricingClient';
import { StatusBadge } from '../components/StatusBadge';
import { TimelineView } from '../components/TimelineView';
import { RescheduleModal } from '../components/RescheduleModal';
import { LiveQuoteWidget } from '../components/LiveQuoteWidget';
import { Currency } from '../components/Currency';
import { PlusCircle, RefreshCw, AlertCircle, Truck } from 'lucide-react';

interface CustomerPortalProps {
  activeTab: string;
}

export const CustomerPortal: React.FC<CustomerPortalProps> = ({ activeTab }) => {
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedOrder, setSelectedOrder] = useState<OrderResponse | null>(null);
  const [timelineEvents, setTimelineEvents] = useState<TrackingEventResponse[]>([]);
  const [isTimelineOpen, setIsTimelineOpen] = useState<boolean>(false);
  const [rescheduleOrder, setRescheduleOrder] = useState<OrderResponse | null>(null);

  const [senderName, setSenderName] = useState('Alice Customer');
  const [senderPhone, setSenderPhone] = useState('+91 98765 43210');
  const [senderAddress, setSenderAddress] = useState('100 Connaught Place');
  const [senderPincode, setSenderPincode] = useState('110001');

  const [recipientName, setRecipientName] = useState('Bob Smith');
  const [recipientPhone, setRecipientPhone] = useState('+91 98123 45678');
  const [recipientAddress, setRecipientAddress] = useState('25 Hauz Khas Village');
  const [recipientPincode, setRecipientPincode] = useState('110016');

  const [lengthCm, setLengthCm] = useState<number>(30);
  const [widthCm, setWidthCm] = useState<number>(20);
  const [heightCm, setHeightCm] = useState<number>(15);
  const [actualWeightKg, setActualWeightKg] = useState<number>(2.5);

  const [isCod, setIsCod] = useState<boolean>(false);
  const [codAmount, setCodAmount] = useState<number>(50);

  const [liveQuote, setLiveQuote] = useState<QuoteResponse | null>(null);
  const [isQuoteLoading, setIsQuoteLoading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const data = await orderClient.getOrders();
      setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, [activeTab]);

  useEffect(() => {
    if (senderPincode.length >= 5 && recipientPincode.length >= 5 && actualWeightKg > 0) {
      setIsQuoteLoading(true);
      pricingClient.calculateQuote({
        pickupPincode: senderPincode,
        dropPincode: recipientPincode,
        lengthCm, widthCm, heightCm, actualWeightKg,
        customerType: 'B2C',
        isCod,
        codAmount: isCod ? codAmount : 0,
      })
        .then(setLiveQuote)
        .catch((err) => console.log('Quote calculation error:', err.message))
        .finally(() => setIsQuoteLoading(false));
    }
  }, [senderPincode, recipientPincode, lengthCm, widthCm, heightCm, actualWeightKg, isCod, codAmount]);

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const newOrder = await orderClient.createOrder({
        senderName, senderPhone, senderAddress, senderPincode,
        recipientName, recipientPhone, recipientAddress, recipientPincode,
        isCod, codAmount: isCod ? codAmount : 0,
        lengthCm, widthCm, heightCm, actualWeightKg,
        quoteId: liveQuote?.quoteId,
      });
      await orderClient.confirmOrder(newOrder.id);
      fetchOrders();
      alert(`Order #${newOrder.trackingNumber} successfully created & confirmed!`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const openTimeline = async (order: OrderResponse) => {
    setSelectedOrder(order);
    try {
      const events = await orderClient.getTimeline(order.id);
      setTimelineEvents(events);
      setIsTimelineOpen(true);
    } catch (err) {
      alert('Failed to load timeline: ' + (err as Error).message);
    }
  };

  const fieldClass = "w-full px-3 py-2 rounded-md bg-white border border-slate-300 text-slate-900 text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none placeholder-slate-400";
  const labelClass = "block text-xs font-medium text-slate-700 mb-1";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

      {/* Create Shipment */}
      {activeTab === 'new-order' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-5 pb-4 border-b border-slate-200">
              <div className="p-2 bg-slate-100 border border-slate-200 text-slate-600 rounded-md">
                <PlusCircle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Create New Shipment</h2>
                <p className="text-xs text-slate-500">Fill in origin, destination, and package specs for instant quote & dispatch.</p>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleCreateOrder} className="space-y-5">
              {/* Origin */}
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2.5 font-mono">1. Origin Address (Pickup)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Sender Full Name</label>
                    <input type="text" required value={senderName} onChange={(e) => setSenderName(e.target.value)} className={fieldClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Sender Phone</label>
                    <input type="text" required value={senderPhone} onChange={(e) => setSenderPhone(e.target.value)} className={fieldClass} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Street Address</label>
                    <input type="text" required value={senderAddress} onChange={(e) => setSenderAddress(e.target.value)} className={fieldClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Pickup Pincode</label>
                    <input type="text" required value={senderPincode} onChange={(e) => setSenderPincode(e.target.value)} className={fieldClass + " font-mono"} />
                  </div>
                </div>
              </div>

              {/* Destination */}
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2.5 font-mono">2. Destination Address (Dropoff)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Recipient Name</label>
                    <input type="text" required value={recipientName} onChange={(e) => setRecipientName(e.target.value)} className={fieldClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Recipient Phone</label>
                    <input type="text" required value={recipientPhone} onChange={(e) => setRecipientPhone(e.target.value)} className={fieldClass} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Destination Address</label>
                    <input type="text" required value={recipientAddress} onChange={(e) => setRecipientAddress(e.target.value)} className={fieldClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Drop Pincode</label>
                    <input type="text" required value={recipientPincode} onChange={(e) => setRecipientPincode(e.target.value)} className={fieldClass + " font-mono"} />
                  </div>
                </div>
              </div>

              {/* Package Specs */}
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2.5 font-mono">3. Package Specifications</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className={labelClass}>Length (cm)</label>
                    <input type="number" min="1" required value={lengthCm} onChange={(e) => setLengthCm(Number(e.target.value))} className={fieldClass + " font-mono"} />
                  </div>
                  <div>
                    <label className={labelClass}>Width (cm)</label>
                    <input type="number" min="1" required value={widthCm} onChange={(e) => setWidthCm(Number(e.target.value))} className={fieldClass + " font-mono"} />
                  </div>
                  <div>
                    <label className={labelClass}>Height (cm)</label>
                    <input type="number" min="1" required value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} className={fieldClass + " font-mono"} />
                  </div>
                  <div>
                    <label className={labelClass}>Weight (kg)</label>
                    <input type="number" step="0.1" min="0.1" required value={actualWeightKg} onChange={(e) => setActualWeightKg(Number(e.target.value))} className={fieldClass + " font-mono"} />
                  </div>
                </div>
              </div>

              {/* COD */}
              <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    id="codCheck"
                    checked={isCod}
                    onChange={(e) => setIsCod(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-400 text-blue-600 focus:ring-1 focus:ring-blue-500"
                  />
                  <label htmlFor="codCheck" className="text-xs font-medium text-slate-800 cursor-pointer">
                    Enable Cash-On-Delivery (COD)
                  </label>
                </div>
                {isCod && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">COD Amount (₹):</span>
                    <input
                      type="number"
                      min="1"
                      value={codAmount}
                      onChange={(e) => setCodAmount(Number(e.target.value))}
                      className="w-24 px-2.5 py-1 rounded-md bg-white border border-slate-300 text-amber-700 font-mono text-xs focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Truck className="w-4 h-4" />}
                <span>{isSubmitting ? 'Processing Dispatch...' : 'Confirm & Dispatch Shipment'}</span>
              </button>
            </form>
          </div>

          <div className="space-y-4">
            <LiveQuoteWidget quote={liveQuote} isLoading={isQuoteLoading} />
          </div>
        </div>
      )}

      {/* Shipments Table */}
      {activeTab === 'my-orders' && (
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
            <div>
              <h2 className="text-base font-bold text-slate-900">My Shipments</h2>
              <p className="text-xs text-slate-500">Track shipment progress, view timeline events, or reschedule failed attempts.</p>
            </div>
            <button
              onClick={fetchOrders}
              className="px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 text-slate-700 text-xs flex items-center gap-1.5 border border-slate-300 font-medium transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
          </div>

          {isLoading ? (
            <div className="p-12 text-center text-slate-500 text-xs">Loading shipments...</div>
          ) : orders.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">No shipments created yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr className="text-slate-600 uppercase tracking-wider text-[10px] font-mono font-semibold">
                    <th className="py-3 px-4">Tracking #</th>
                    <th className="py-3 px-4">Recipient</th>
                    <th className="py-3 px-4">Route</th>
                    <th className="py-3 px-4 text-right">Charge</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 font-mono font-semibold text-blue-700">{o.trackingNumber}</td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{o.recipientName}</div>
                        <div className="text-[11px] text-slate-500">{o.recipientAddress}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-600">
                        {o.pickupZoneCode} → {o.dropZoneCode}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-emerald-700 text-right"><Currency amount={o.totalCharge} /></td>
                      <td className="py-3 px-4"><StatusBadge status={o.status} /></td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openTimeline(o)}
                            className="px-2.5 py-1 rounded-md bg-white hover:bg-slate-50 text-slate-700 text-[11px] border border-slate-300 transition-colors font-medium"
                          >
                            Timeline
                          </button>
                          {(o.status === 'FAILED' || o.status === 'RESCHEDULED') && (
                            <button
                              onClick={() => setRescheduleOrder(o)}
                              className="px-2.5 py-1 rounded-md bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 text-[11px] font-semibold transition-colors"
                            >
                              Reschedule
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Timeline Modal */}
      {isTimelineOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white border border-slate-200 rounded-lg w-full max-w-2xl p-5 shadow-lg relative max-h-[85vh] overflow-y-auto">
            <button
              onClick={() => setIsTimelineOpen(false)}
              className="absolute top-4 right-4 p-1 rounded text-slate-500 hover:text-slate-900 hover:bg-slate-100 text-sm"
            >
              ✕
            </button>
            <h3 className="text-sm font-bold text-slate-900 mb-0.5">Timeline Audit History</h3>
            <p className="text-xs text-slate-500 font-mono mb-4">Tracking #{selectedOrder.trackingNumber}</p>
            <TimelineView events={timelineEvents} />
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleOrder && (
        <RescheduleModal
          orderId={rescheduleOrder.id}
          trackingNumber={rescheduleOrder.trackingNumber}
          isOpen={!!rescheduleOrder}
          onClose={() => setRescheduleOrder(null)}
          onSuccess={fetchOrders}
        />
      )}
    </div>
  );
};
