import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { agentClient, AgentResponse } from '../api/agentClient';
import { orderClient, OrderResponse, OrderStatus } from '../api/orderClient';
import { StatusBadge } from '../components/StatusBadge';
import { Currency } from '../components/Currency';
import { Truck, Navigation, CheckCircle2, XCircle, AlertTriangle, RefreshCw } from 'lucide-react';

export const AgentPortal: React.FC = () => {
  const { user } = useAuth();
  const [agentProfile, setAgentProfile] = useState<AgentResponse | null>(null);
  const [deliveries, setDeliveries] = useState<OrderResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [failedReasonOrder, setFailedReasonOrder] = useState<OrderResponse | null>(null);
  const [failureReason, setFailureReason] = useState<string>('');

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

  useEffect(() => { fetchAgentData(); }, [user?.agentId]);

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
              position.coords.latitude, position.coords.longitude,
              position.coords.speed || undefined, position.coords.heading || undefined
            );
            setAgentProfile(updated);
            alert(`Location telemetry sent! (${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)})`);
          } catch (err) {
            alert('Failed to send location telemetry: ' + (err as Error).message);
          }
        },
        async () => {
          const lat = 28.6304 + (Math.random() - 0.5) * 0.01;
          const lon = 77.2177 + (Math.random() - 0.5) * 0.01;
          const updated = await agentClient.updateLocation(agentProfile.id, lat, lon);
          setAgentProfile(updated);
          alert(`Simulated GPS telemetry updated! (${lat.toFixed(4)}, ${lon.toFixed(4)})`);
        }
      );
    } else {
      const updated = await agentClient.updateLocation(agentProfile.id, 28.6304, 77.2177);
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      {/* Agent Header */}
      {agentProfile && (
        <div className="bg-white border border-slate-200 rounded-lg px-5 py-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-2 bg-amber-50 border border-amber-200 text-amber-700 rounded-md">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-900">{agentProfile.fullName}</h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-sm bg-slate-100 text-slate-600 border border-slate-200">
                  {agentProfile.vehicleType}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-mono mt-0.5">
                Zone: {agentProfile.homeZoneCode || 'Global'} &nbsp;|&nbsp; Workload: {agentProfile.currentWorkload}/{agentProfile.maxCapacity} orders
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={updateLocationTelemetry}
              className="px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium border border-slate-300 transition-colors flex items-center gap-1.5"
            >
              <Navigation className="w-3.5 h-3.5 text-blue-600" /> GPS Telemetry
            </button>
            <button
              onClick={toggleAvailability}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                agentProfile.status === 'AVAILABLE'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
              }`}
            >
              {agentProfile.status === 'AVAILABLE' ? '● Available' : '● Unavailable'}
            </button>
          </div>
        </div>
      )}

      {/* Delivery Queue */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <div>
            <h3 className="text-base font-bold text-slate-900">Assigned Delivery Queue</h3>
            <p className="text-xs text-slate-500">Process assigned packages through lifecycle state transitions.</p>
          </div>
          <button
            onClick={fetchAgentData}
            className="px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 text-slate-700 text-xs flex items-center gap-1.5 border border-slate-300 font-medium transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-slate-500 text-xs">Loading assigned deliveries...</div>
        ) : deliveries.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-sm">No active deliveries assigned currently.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5">
            {deliveries.map((o) => (
              <div key={o.id} className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3 hover:border-slate-300 transition-colors">
                <div className="flex items-start justify-between pb-2.5 border-b border-slate-200">
                  <div>
                    <span className="font-mono font-bold text-blue-700 text-sm">{o.trackingNumber}</span>
                    <div className="text-[11px] text-slate-500 font-mono mt-0.5">{o.pickupZoneCode} → {o.dropZoneCode}</div>
                  </div>
                  <StatusBadge status={o.status} />
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-white p-2.5 rounded-md border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold uppercase font-mono block mb-1">Origin</span>
                    <div className="font-semibold text-slate-800">{o.senderName}</div>
                    <div className="text-slate-500 text-[11px] mt-0.5">{o.senderAddress} ({o.senderPincode})</div>
                    <div className="text-blue-600 text-[11px] font-mono mt-1">{o.senderPhone}</div>
                  </div>

                  <div className="bg-white p-2.5 rounded-md border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold uppercase font-mono block mb-1">Destination</span>
                    <div className="font-semibold text-slate-800">{o.recipientName}</div>
                    <div className="text-slate-500 text-[11px] mt-0.5">{o.recipientAddress} ({o.recipientPincode})</div>
                    <div className="text-blue-600 text-[11px] font-mono mt-1">{o.recipientPhone}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs bg-white p-2.5 rounded-md border border-slate-200">
                  <span className="text-slate-500">Specs:</span>
                  <span className="font-mono text-slate-700">{o.chargeableWeightKg} kg ({o.lengthCm}×{o.widthCm}×{o.heightCm} cm)</span>
                  {o.isCod && (
                    <span className="font-mono text-amber-700 font-bold">COD: <Currency amount={o.codAmount} /></span>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="pt-2 border-t border-slate-200">
                  {o.status === 'ASSIGNED' && (
                    <button
                      onClick={() => handleStatusUpdate(o.id, 'PICKED_UP', 'Package picked up from sender address')}
                      className="w-full py-2 rounded-md bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs transition-colors"
                    >
                      Confirm Pickup → PICKED_UP
                    </button>
                  )}
                  {o.status === 'PICKED_UP' && (
                    <button
                      onClick={() => handleStatusUpdate(o.id, 'IN_TRANSIT', 'Package in transit to destination area')}
                      className="w-full py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors"
                    >
                      Start Transit → IN_TRANSIT
                    </button>
                  )}
                  {o.status === 'IN_TRANSIT' && (
                    <button
                      onClick={() => handleStatusUpdate(o.id, 'OUT_FOR_DELIVERY', 'Agent out for final delivery attempt')}
                      className="w-full py-2 rounded-md bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs transition-colors"
                    >
                      Out For Delivery → OFD
                    </button>
                  )}
                  {o.status === 'OUT_FOR_DELIVERY' && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleStatusUpdate(o.id, 'DELIVERED', 'Delivered to recipient')}
                        className="py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Delivered
                      </button>
                      <button
                        onClick={() => setFailedReasonOrder(o)}
                        className="py-2 rounded-md bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Failed
                      </button>
                    </div>
                  )}
                  {o.status === 'FAILED' && (
                    <div className="p-2 bg-rose-50 border border-rose-200 rounded-md text-[11px] text-rose-700 text-center font-mono">
                      Delivery Failed — Awaiting customer reschedule
                    </div>
                  )}
                  {o.status === 'DELIVERED' && (
                    <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-md text-[11px] text-emerald-700 text-center font-bold font-mono">
                      ✓ Completed & Delivered
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Failure Reason Modal */}
      {failedReasonOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white border border-slate-200 rounded-lg w-full max-w-md p-5 shadow-lg space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-rose-50 border border-rose-200 text-rose-600 rounded-md">
                <AlertTriangle className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Delivery Failure Reason</h3>
                <p className="text-xs text-slate-500 font-mono">Order #{failedReasonOrder.trackingNumber}</p>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Failure Reason (Required)
              </label>
              <textarea
                rows={3}
                required
                placeholder="e.g. Recipient unavailable, wrong address, premises locked..."
                value={failureReason}
                onChange={(e) => setFailureReason(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-white border border-slate-300 text-slate-900 text-xs focus:border-rose-400 focus:outline-none resize-none"
              />
            </div>
            <div className="flex items-center justify-end gap-2.5">
              <button
                onClick={() => setFailedReasonOrder(null)}
                className="px-3.5 py-1.5 text-xs font-medium rounded-md bg-white text-slate-700 border border-slate-300 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!failureReason.trim()) { alert('Failure reason is mandatory!'); return; }
                  handleStatusUpdate(failedReasonOrder.id, 'FAILED', failureReason.trim());
                }}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-md bg-rose-600 hover:bg-rose-700 text-white transition-colors"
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
