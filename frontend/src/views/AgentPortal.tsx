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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Agent Status Header Banner */}
      {agentProfile && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 bg-amber-950/80 border border-amber-800/80 text-amber-400 rounded-lg">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-100 tracking-tight">{agentProfile.fullName}</h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 text-amber-300 border border-slate-800">
                  {agentProfile.vehicleType}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Home Zone: {agentProfile.homeZoneCode || 'Global'} | Workload: {agentProfile.currentWorkload} / {agentProfile.maxCapacity} active orders
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={updateLocationTelemetry}
              className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-200 text-xs font-medium border border-slate-800 transition-colors flex items-center gap-1.5"
            >
              <Navigation className="w-3.5 h-3.5 text-sky-400" /> GPS Telemetry
            </button>

            <button
              onClick={toggleAvailability}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                agentProfile.status === 'AVAILABLE'
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800/80 hover:bg-emerald-900'
                  : 'bg-rose-950/80 text-rose-300 border-rose-800/80 hover:bg-rose-900'
              }`}
            >
              Status: {agentProfile.status}
            </button>
          </div>
        </div>
      )}

      {/* Deliveries List */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-slate-100 tracking-tight">Assigned Delivery Queue</h3>
            <p className="text-xs text-slate-400">Process assigned packages through lifecycle state transitions.</p>
          </div>
          <button
            onClick={fetchAgentData}
            className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 text-xs flex items-center gap-1.5 border border-slate-800 font-medium"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Queue
          </button>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-slate-400 text-xs">Loading assigned deliveries...</div>
        ) : deliveries.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-sm">No active deliveries assigned currently.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {deliveries.map((o) => (
              <div key={o.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4.5 space-y-3 hover:border-slate-700 transition-colors">
                <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
                  <div>
                    <span className="font-mono font-bold text-sky-400 text-sm">{o.trackingNumber}</span>
                    <div className="text-[11px] text-slate-400 font-mono mt-0.5">Route: {o.pickupZoneCode} → {o.dropZoneCode}</div>
                  </div>
                  <StatusBadge status={o.status} />
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800/80">
                    <span className="text-[10px] text-slate-400 font-bold uppercase font-mono block mb-1">Origin (Pickup)</span>
                    <div className="font-semibold text-slate-200">{o.senderName}</div>
                    <div className="text-slate-400 text-[11px] mt-0.5">{o.senderAddress} ({o.senderPincode})</div>
                    <div className="text-sky-400 text-[11px] font-mono mt-1">{o.senderPhone}</div>
                  </div>

                  <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800/80">
                    <span className="text-[10px] text-slate-400 font-bold uppercase font-mono block mb-1">Destination (Drop)</span>
                    <div className="font-semibold text-slate-200">{o.recipientName}</div>
                    <div className="text-slate-400 text-[11px] mt-0.5">{o.recipientAddress} ({o.recipientPincode})</div>
                    <div className="text-sky-400 text-[11px] font-mono mt-1">{o.recipientPhone}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
                  <span className="text-slate-400">Payload Specs:</span>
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
                      className="w-full py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition-all"
                    >
                      Confirm Pickup (Mark PICKED_UP)
                    </button>
                  )}

                  {o.status === 'PICKED_UP' && (
                    <button
                      onClick={() => handleStatusUpdate(o.id, 'IN_TRANSIT', 'Package in transit to destination area')}
                      className="w-full py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs transition-all"
                    >
                      Start Transit (Mark IN_TRANSIT)
                    </button>
                  )}

                  {o.status === 'IN_TRANSIT' && (
                    <button
                      onClick={() => handleStatusUpdate(o.id, 'OUT_FOR_DELIVERY', 'Agent out for final delivery attempt')}
                      className="w-full py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs transition-all"
                    >
                      Out For Delivery (Mark OUT_FOR_DELIVERY)
                    </button>
                  )}

                  {o.status === 'OUT_FOR_DELIVERY' && (
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        onClick={() => handleStatusUpdate(o.id, 'DELIVERED', 'Delivered to recipient with cash collected if COD')}
                        className="py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-all flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Delivered
                      </button>
                      <button
                        onClick={() => setFailedReasonOrder(o)}
                        className="py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition-all flex items-center justify-center gap-1.5"
                      >
                        <XCircle className="w-4 h-4" /> Mark Failed
                      </button>
                    </div>
                  )}

                  {o.status === 'FAILED' && (
                    <div className="p-2 bg-rose-950/60 border border-rose-800/60 rounded-lg text-[11px] text-rose-300 text-center font-mono">
                      Delivery Failed. Awaiting customer reschedule.
                    </div>
                  )}

                  {o.status === 'DELIVERED' && (
                    <div className="p-2 bg-emerald-950/60 border border-emerald-800/60 rounded-lg text-[11px] text-emerald-300 text-center font-bold font-mono">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md p-5 shadow-2xl space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-rose-950/80 border border-rose-800/80 text-rose-400 rounded-lg">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-100">Delivery Failure Reason</h3>
                <p className="text-xs text-slate-400 font-mono">Order #{failedReasonOrder.trackingNumber}</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Mandatory Failure Reason (Required)
              </label>
              <textarea
                rows={3}
                required
                placeholder="e.g. Recipient unavailable, wrong address, premises locked..."
                value={failureReason}
                onChange={(e) => setFailureReason(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-rose-500 focus:outline-none resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                onClick={() => setFailedReasonOrder(null)}
                className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700"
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
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-rose-600 hover:bg-rose-500 text-white"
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

