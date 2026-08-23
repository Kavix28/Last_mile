import React, { useState, useEffect } from 'react';
import { orderClient, OrderResponse, TrackingEventResponse } from '../api/orderClient';
import { pricingClient, QuoteResponse } from '../api/pricingClient';
import { StatusBadge } from '../components/StatusBadge';
import { TimelineView } from '../components/TimelineView';
import { RescheduleModal } from '../components/RescheduleModal';
import { LiveQuoteWidget } from '../components/LiveQuoteWidget';
import { Currency } from '../components/Currency';
import { Package, Truck, PlusCircle, Calendar, RefreshCw, AlertCircle, CheckCircle2, Clock } from 'lucide-react';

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

  // Form State
  const [senderName, setSenderName] = useState('Alice Customer');
  const [senderPhone, setSenderPhone] = useState('+15550000002');
  const [senderAddress, setSenderAddress] = useState('100 Connaught Place');
  const [senderPincode, setSenderPincode] = useState('110001');

  const [recipientName, setRecipientName] = useState('Bob Smith');
  const [recipientPhone, setRecipientPhone] = useState('+15559876543');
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

  useEffect(() => {
    fetchOrders();
  }, [activeTab]);

  // Live Quote calculation trigger
  useEffect(() => {
    if (senderPincode.length >= 5 && recipientPincode.length >= 5 && actualWeightKg > 0) {
      setIsQuoteLoading(true);
      pricingClient.calculateQuote({
        pickupPincode: senderPincode,
        dropPincode: recipientPincode,
        lengthCm,
        widthCm,
        heightCm,
        actualWeightKg,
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
        senderName,
        senderPhone,
        senderAddress,
        senderPincode,
        recipientName,
        recipientPhone,
        recipientAddress,
        recipientPincode,
        isCod,
        codAmount: isCod ? codAmount : 0,
        lengthCm,
        widthCm,
        heightCm,
        actualWeightKg,
        quoteId: liveQuote?.quoteId,
      });

      // Confirm order automatically to lock snapshot & trigger agent assignment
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Create Order Form / Live Quote Preview */}
      {activeTab === 'new-order' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
              <div className="p-2.5 bg-sky-950 border border-sky-800 text-sky-400 rounded-xl">
                <PlusCircle className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-100">Create New Shipment</h2>
                <p className="text-xs text-slate-400">Fill in origin, destination, and package specs for instant quote & dispatch.</p>
              </div>
            </div>

            {error && (
              <div className="mb-6 p-4 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleCreateOrder} className="space-y-5">
              {/* Pickup Address */}
              <div>
                <h3 className="text-xs font-bold text-sky-400 uppercase tracking-wider mb-2.5 font-mono">1. Origin Address (Pickup)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Sender Full Name</label>
                    <input
                      type="text"
                      required
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Sender Phone</label>
                    <input
                      type="text"
                      required
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-300 mb-1">Street Address</label>
                    <input
                      type="text"
                      required
                      value={senderAddress}
                      onChange={(e) => setSenderAddress(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Pickup Pincode / Zip</label>
                    <input
                      type="text"
                      required
                      value={senderPincode}
                      onChange={(e) => setSenderPincode(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs font-mono focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Delivery Address */}
              <div>
                <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2.5 font-mono">2. Destination Address (Dropoff)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Recipient Name</label>
                    <input
                      type="text"
                      required
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Recipient Phone</label>
                    <input
                      type="text"
                      required
                      value={recipientPhone}
                      onChange={(e) => setRecipientPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-300 mb-1">Destination Address</label>
                    <input
                      type="text"
                      required
                      value={recipientAddress}
                      onChange={(e) => setRecipientAddress(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Drop Pincode / Zip</label>
                    <input
                      type="text"
                      required
                      value={recipientPincode}
                      onChange={(e) => setRecipientPincode(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs font-mono focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Package Specs */}
              <div>
                <h3 className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-2.5 font-mono">3. Package Specifications</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-300 mb-1">Length (cm)</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={lengthCm}
                      onChange={(e) => setLengthCm(Number(e.target.value))}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs font-mono focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-300 mb-1">Width (cm)</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={widthCm}
                      onChange={(e) => setWidthCm(Number(e.target.value))}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs font-mono focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-300 mb-1">Height (cm)</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={heightCm}
                      onChange={(e) => setHeightCm(Number(e.target.value))}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs font-mono focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-300 mb-1">Actual Weight (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      required
                      value={actualWeightKg}
                      onChange={(e) => setActualWeightKg(Number(e.target.value))}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs font-mono focus:border-sky-500"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Type */}
              <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    id="codCheck"
                    checked={isCod}
                    onChange={(e) => setIsCod(e.target.checked)}
                    className="w-4 h-4 rounded text-sky-600 bg-slate-900 border-slate-700 focus:ring-0"
                  />
                  <label htmlFor="codCheck" className="text-xs font-medium text-slate-200 cursor-pointer">
                    Enable Cash-On-Delivery (COD)
                  </label>
                </div>

                {isCod && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">COD Amount (₹):</span>
                    <input
                      type="number"
                      min="1"
                      value={codAmount}
                      onChange={(e) => setCodAmount(Number(e.target.value))}
                      className="w-24 px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-amber-400 font-mono text-xs"
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Truck className="w-4 h-4" />}
                <span>{isSubmitting ? 'Processing Dispatch...' : 'Confirm & Dispatch Shipment'}</span>
              </button>
            </form>
          </div>

          {/* Live Quote Sidebar Widget */}
          <div className="space-y-4">
            <LiveQuoteWidget quote={liveQuote} isLoading={isQuoteLoading} />
          </div>
        </div>
      )}

      {/* Orders History List */}
      {activeTab === 'my-orders' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h2 className="text-lg font-bold text-slate-100 tracking-tight">My Shipments</h2>
              <p className="text-xs text-slate-400">Track shipment progress, view immutable timeline events, or reschedule failed attempts.</p>
            </div>
            <button
              onClick={fetchOrders}
              className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 text-xs flex items-center gap-1.5 border border-slate-800 font-medium"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
          </div>

          {isLoading ? (
            <div className="p-12 text-center text-slate-400 text-xs">Loading shipments...</div>
          ) : orders.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-sm">No shipments created yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px] font-mono">
                    <th className="py-2.5 px-3">Tracking #</th>
                    <th className="py-2.5 px-3">Recipient</th>
                    <th className="py-2.5 px-3">Route</th>
                    <th className="py-2.5 px-3 text-right">Charge</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-3 font-mono font-semibold text-sky-400">{o.trackingNumber}</td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-200">{o.recipientName}</div>
                        <div className="text-[11px] text-slate-400">{o.recipientAddress}</div>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-300">
                        {o.pickupZoneCode} → {o.dropZoneCode}
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-emerald-400 text-right"><Currency amount={o.totalCharge} /></td>
                      <td className="py-3 px-3">
                        <StatusBadge status={o.status} />
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openTimeline(o)}
                            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] border border-slate-700 transition-colors font-medium"
                          >
                            Timeline
                          </button>
                          {(o.status === 'FAILED' || o.status === 'RESCHEDULED') && (
                            <button
                              onClick={() => setRescheduleOrder(o)}
                              className="px-2.5 py-1 rounded bg-orange-950/80 text-orange-300 border border-orange-800/80 hover:bg-orange-900 text-[11px] font-semibold transition-colors"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-2xl p-5 shadow-2xl relative max-h-[85vh] overflow-y-auto">
            <button
              onClick={() => setIsTimelineOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-800"
            >
              ✕
            </button>
            <h3 className="text-base font-bold text-slate-100 mb-0.5">Timeline Audit History</h3>
            <p className="text-xs text-slate-400 font-mono mb-5">Tracking #{selectedOrder.trackingNumber}</p>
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

