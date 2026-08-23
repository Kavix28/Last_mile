import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { agentClient, AgentResponse } from '../api/agentClient';
import { orderClient, OrderResponse, OrderStatus } from '../api/orderClient';
import { StatusBadge } from '../components/StatusBadge';
import { Currency } from '../components/Currency';
import { Truck, Navigation, CheckCircle2, XCircle, PackageCheck, AlertTriangle, RefreshCw } from 'lucide-react';

export const AgentPortal: React.FC = () => {
  const { user } = useAuth();
  const [agentProfile, setAgentProfile] = useState<AgentResponse | null>(null);
  const [deliveries, setDeliveries] = useState<OrderResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [failedReasonOrder, setFailedReasonOrder] = useState<OrderResponse | null>(null);
  const [failureReason, setFailureReason] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const fetchAgentData = async () => {
    if (!user?.agentId) return;
    setIsLoading(true);
    try {
      const profile = await agentClient.getAgentById(user.agentId);
      setAgentProfile(profile);
      const orders = await agentClient.getAgentDeliveries(user.agentId);
      setDeliveries(orders);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAgentData();
  }, [user?.agentId]);

  const toggleAvailability = async () => {
    if (!agentProfile) return;
    const newStatus = agentProfile.status === 'AVAILABLE' ? 'UNAVAILABLE' : 'AVAILABLE';
    try {
      const updated = await agentClient.updateAvailability(agentProfile.id, newStatus);
      setAgentProfile(updated);
    } catch (err) {
      alert('Failed to update availability: ' + (err as Error).message);
    }
  };

  const updateLocationTelemetry = async () => {
    if (!agentProfile) return;
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const updated = await agentClient.updateLocation(
              agentProfile.id,
              position.coords.latitude,
              position.coords.longitude,
              position.coords.speed || undefined,
              position.coords.heading || undefined
            );
            setAgentProfile(updated);
            alert(`Location telemetry sent! (${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)})`);
          } catch (err) {
            alert('Failed to send location telemetry: ' + (err as Error).message);
          }
        },
        async () => {
          // Fallback to simulated GPS coordinates (CP Delhi)
          const lat = 28.6304 + (Math.random() - 0.5) * 0.01;
          const lon = 77.2177 + (Math.random() - 0.5) * 0.01;
          const updated = await agentClient.updateLocation(agentProfile.id, lat, lon);
          setAgentProfile(updated);
          alert(`Simulated GPS telemetry updated! (${lat.toFixed(4)}, ${lon.toFixed(4)})`);
        }
      );
    } else {
      const lat = 28.6304;
      const lon = 77.2177;
      const updated = await agentClient.updateLocation(agentProfile.id, lat, lon);
      setAgentProfile(updated);
      alert('Updated location telemetry.');
    }
  };

  const handleStatusUpdate = async (orderId: number, nextStatus: OrderStatus, reason?: string) => {
    try {
      await orderClient.updateStatus(orderId, nextStatus, reason);
      fetchAgentData();
      setFailedReasonOrder(null);
      setFailureReason('');
    } catch (err) {
      alert('Status update failed: ' + (err as Error).message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Agent Status Header Banner */}
      {agentProfile && (
        <div className="bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-amber-950 border border-amber-800 text-amber-400 rounded-2xl">
              <Truck className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-100">{agentProfile.fullName}</h2>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700">
                  {agentProfile.vehicleType}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Home Zone: {agentProfile.homeZoneCode || 'Global'} | Workload: {agentProfile.currentWorkload} / {agentProfile.maxCapacity} active orders
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={updateLocationTelemetry}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors flex items-center gap-1.5"
            >
              <Navigation className="w-3.5 h-3.5 text-sky-400" /> Update GPS
            </button>

            <button
              onClick={toggleAvailability}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border shadow-lg ${
                agentProfile.status === 'AVAILABLE'
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-800 hover:bg-emerald-900 shadow-emerald-950/50'
                  : 'bg-rose-950 text-rose-300 border-rose-800 hover:bg-rose-900 shadow-rose-950/50'
              }`}
            >
              Status: {agentProfile.status}
            </button>
          </div>
        </div>
      )}

      {/* Deliveries List */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-slate-100">Assigned Delivery Queue</h3>
            <p className="text-xs text-slate-400">Process assigned packages through lifecycle state transitions.</p>
          </div>
          <button
            onClick={fetchAgentData}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1.5 border border-slate-700"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-slate-400 text-xs">Loading assigned deliveries...</div>
        ) : deliveries.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-sm">No active deliveries assigned currently.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {deliveries.map((o) => (
              <div key={o.id} className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4 hover:border-slate-700 transition-colors">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div>
                    <span className="font-mono font-bold text-sky-400 text-sm">{o.trackingNumber}</span>
                    <div className="text-[11px] text-slate-400 font-mono mt-0.5">Route: {o.pickupZoneCode} → {o.dropZoneCode}</div>
                  </div>
                  <StatusBadge status={o.status} />
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800/80">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Pickup From</span>
                    <div className="font-semibold text-slate-200">{o.senderName}</div>
                    <div className="text-slate-400 text-[11px] mt-0.5">{o.senderAddress} ({o.senderPincode})</div>
                    <div className="text-sky-400 text-[11px] font-mono mt-1">{o.senderPhone}</div>
                  </div>

                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800/80">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Deliver To</span>
                    <div className="font-semibold text-slate-200">{o.recipientName}</div>
                    <div className="text-slate-400 text-[11px] mt-0.5">{o.recipientAddress} ({o.recipientPincode})</div>
                    <div className="text-sky-400 text-[11px] font-mono mt-1">{o.recipientPhone}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/80">
                  <span className="text-slate-400">Weight & Specs:</span>
                  <span className="font-mono text-slate-200">{o.chargeableWeightKg} kg ({o.lengthCm}x{o.widthCm}x{o.heightCm} cm)</span>
                  {o.isCod && (
                    <span className="font-mono text-amber-400 font-bold flex items-center gap-1">
                      COD: <Currency amount={o.codAmount} />
                    </span>
                  )}
                </div>

                {/* State Machine Transition Action Controls */}
                <div className="pt-2 border-t border-slate-800">
                  {o.status === 'ASSIGNED' && (
                    <button
                      onClick={() => handleStatusUpdate(o.id, 'PICKED_UP', 'Package picked up from sender address')}
                      className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-600/25 transition-all"
                    >
                      Confirm Pickup (Mark PICKED_UP)
                    </button>
                  )}

                  {o.status === 'PICKED_UP' && (
                    <button
                      onClick={() => handleStatusUpdate(o.id, 'IN_TRANSIT', 'Package in transit to destination area')}
                      className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-lg shadow-cyan-600/25 transition-all"
                    >
                      Start Transit (Mark IN_TRANSIT)
                    </button>
                  )}

                  {o.status === 'IN_TRANSIT' && (
                    <button
                      onClick={() => handleStatusUpdate(o.id, 'OUT_FOR_DELIVERY', 'Agent out for final delivery attempt')}
                      className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-lg shadow-amber-600/25 transition-all"
                    >
                      Out For Delivery (Mark OUT_FOR_DELIVERY)
                    </button>
                  )}

                  {o.status === 'OUT_FOR_DELIVERY' && (
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => handleStatusUpdate(o.id, 'DELIVERED', 'Delivered to recipient with cash collected if COD')}
                        className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/25 transition-all flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Delivered
                      </button>
                      <button
                        onClick={() => setFailedReasonOrder(o)}
                        className="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-600/25 transition-all flex items-center justify-center gap-1.5"
                      >
                        <XCircle className="w-4 h-4" /> Mark Failed
                      </button>
                    </div>
                  )}

                  {o.status === 'FAILED' && (
                    <div className="p-2.5 bg-rose-950/60 border border-rose-800/60 rounded-xl text-[11px] text-rose-300">
                      Delivery Failed. Waiting for customer rescheduling.
                    </div>
                  )}

                  {o.status === 'DELIVERED' && (
                    <div className="p-2.5 bg-emerald-950/60 border border-emerald-800/60 rounded-xl text-[11px] text-emerald-300 text-center font-bold">
                      ✓ Completed & Delivered
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Mandatory Failure Reason Modal */}
      {failedReasonOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-rose-950 border border-rose-800 text-rose-400 rounded-xl">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-100">Delivery Failure Reason</h3>
                <p className="text-xs text-slate-400 font-mono">Order #{failedReasonOrder.trackingNumber}</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Mandatory Failure Reason (Required)
              </label>
              <textarea
                rows={3}
                required
                placeholder="e.g. Recipient unavailable, wrong address, premises locked..."
                value={failureReason}
                onChange={(e) => setFailureReason(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-rose-500 focus:outline-none resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setFailedReasonOrder(null)}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!failureReason.trim()) {
                    alert('Failure reason is mandatory!');
                    return;
                  }
                  handleStatusUpdate(failedReasonOrder.id, 'FAILED', failureReason.trim());
                }}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/30"
              >
                Record Failure
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
