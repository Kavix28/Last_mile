import React, { useState, useEffect } from 'react';
import { adminClient, DashboardAnalyticsResponse, AuditLogResponse } from '../api/adminClient';
import { orderClient, OrderResponse, OrderStatus, TrackingEventResponse } from '../api/orderClient';
import { agentClient, AgentResponse } from '../api/agentClient';
import { zoneClient, ZoneResponse, CreateZoneRequest, CreateZoneAreaRequest } from '../api/zoneClient';
import { rateCardClient, RateCardResponse, CreateRateCardRequest } from '../api/rateCardClient';
import { StatusBadge } from '../components/StatusBadge';
import { TimelineView } from '../components/TimelineView';
import { Currency } from '../components/Currency';
import { formatINR } from '../utils/currency';
import {
  BarChart3, Users, Truck, IndianRupee, CheckCircle, AlertTriangle, Layers, Tag, MapPin,
  RefreshCw, UserPlus, Sliders, ShieldCheck, Plus, Search, Filter
} from 'lucide-react';

interface AdminPortalProps {
  activeTab: string;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({ activeTab }) => {
  const [analytics, setAnalytics] = useState<DashboardAnalyticsResponse | null>(null);
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [agents, setAgents] = useState<AgentResponse[]>([]);
  const [zones, setZones] = useState<ZoneResponse[]>([]);
  const [rateCards, setRateCards] = useState<RateCardResponse[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Modals
  const [manualAssignOrder, setManualAssignOrder] = useState<OrderResponse | null>(null);
  const [selectedAgentId, setSelectedAgentId] = useState<number>(0);
  const [selectedTimelineOrder, setSelectedTimelineOrder] = useState<OrderResponse | null>(null);
  const [timelineEvents, setTimelineEvents] = useState<TrackingEventResponse[]>([]);

  // Create Zone Modal state
  const [isZoneModalOpen, setIsZoneModalOpen] = useState<boolean>(false);
  const [newZoneCode, setNewZoneCode] = useState<string>('');
  const [newZoneName, setNewZoneName] = useState<string>('');
  const [newZoneDesc, setNewZoneDesc] = useState<string>('');

  // Create Rate Card Modal state
  const [isRateModalOpen, setIsRateModalOpen] = useState<boolean>(false);
  const [newRateCode, setNewRateCode] = useState<string>('');
  const [newRateName, setNewRateName] = useState<string>('');
  const [newCustomerType, setNewCustomerType] = useState<'B2B' | 'B2C'>('B2C');
  const [newMovementType, setNewMovementType] = useState<'INTRA_ZONE' | 'INTER_ZONE'>('INTRA_ZONE');
  const [newBaseRate, setNewBaseRate] = useState<number>(15.0);
  const [newMinWeight, setNewMinWeight] = useState<number>(0.5);

  const fetchAllData = async () => {
    setIsLoading(true);
    try {
      const [analyticsData, ordersData, agentsData, zonesData, ratesData, auditData] = await Promise.all([
        adminClient.getAnalytics(),
        orderClient.getOrders(),
        agentClient.getAgents(),
        zoneClient.getZones(),
        rateCardClient.getRateCards(),
        adminClient.getAuditLogs(),
      ]);
      setAnalytics(analyticsData);
      setOrders(ordersData);
      setAgents(agentsData);
      setZones(zonesData);
      setRateCards(ratesData);
      setAuditLogs(auditData);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [activeTab]);

  const handleManualAssign = async () => {
    if (!manualAssignOrder || !selectedAgentId) return;
    try {
      await orderClient.manualAssign(manualAssignOrder.id, selectedAgentId, 'Manually assigned via Admin Operations Console');
      setManualAssignOrder(null);
      fetchAllData();
      alert('Order successfully assigned to agent!');
    } catch (err) {
      alert('Manual assignment failed: ' + (err as Error).message);
    }
  };

  const handleAutoAssign = async (orderId: number) => {
    try {
      await orderClient.autoAssign(orderId);
      fetchAllData();
      alert('Auto-assignment executed successfully!');
    } catch (err) {
      alert('Auto-assignment failed: ' + (err as Error).message);
    }
  };

  const openTimeline = async (order: OrderResponse) => {
    setSelectedTimelineOrder(order);
    try {
      const events = await orderClient.getTimeline(order.id);
      setTimelineEvents(events);
    } catch (err) {
      alert('Failed to load timeline: ' + (err as Error).message);
    }
  };

  const handleCreateZone = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await zoneClient.createZone({ code: newZoneCode, name: newZoneName, description: newZoneDesc });
      setIsZoneModalOpen(false);
      setNewZoneCode('');
      setNewZoneName('');
      setNewZoneDesc('');
      fetchAllData();
      alert('Zone created successfully!');
    } catch (err) {
      alert('Create zone failed: ' + (err as Error).message);
    }
  };

  const handleCreateRateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await rateCardClient.createRateCard({
        code: newRateCode,
        name: newRateName,
        customerType: newCustomerType,
        movementType: newMovementType,
        baseRate: newBaseRate,
        minWeightKg: newMinWeight,
        codSurchargePercentage: 2.5,
        codMinSurcharge: 2.0,
        slabs: [
          { minWeightKg: 0.0, maxWeightKg: 10.0, ratePerKg: 2.0, flatExtraFee: 0.0 }
        ]
      });
      setIsRateModalOpen(false);
      setNewRateCode('');
      setNewRateName('');
      fetchAllData();
      alert('Rate card created successfully!');
    } catch (err) {
      alert('Create rate card failed: ' + (err as Error).message);
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (statusFilter === 'ALL') return true;
    return o.status === statusFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* 1. Analytics Dashboard View */}
      {(activeTab === 'admin-dashboard' || !activeTab) && (
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
            <div>
              <h2 className="text-lg font-bold text-slate-100 tracking-tight">Operational Analytics Overview</h2>
              <p className="text-xs text-slate-400">Live operational metrics aggregated directly from relational database.</p>
            </div>
            <button
              onClick={fetchAllData}
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs flex items-center gap-1.5 border border-slate-800 font-medium"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh Metrics
            </button>
          </div>

          {analytics && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-sm space-y-1">
                <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
                  <span>Total Orders</span>
                  <BarChart3 className="w-4 h-4 text-sky-400" />
                </div>
                <div className="text-xl font-bold text-slate-100 font-mono">{analytics.totalOrders}</div>
                <div className="text-[11px] text-slate-400 font-mono">
                  Active: <span className="text-sky-400 font-semibold">{analytics.activeOrders}</span> | Delivered: <span className="text-emerald-400 font-semibold">{analytics.deliveredOrders}</span>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-sm space-y-1">
                <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
                  <span>Platform Revenue</span>
                  <IndianRupee className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-xl font-bold text-emerald-400 font-mono">
                  <Currency amount={analytics.totalRevenue} />
                </div>
                <div className="text-[11px] text-slate-400 font-mono">Financial Snapshots Verified</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-sm space-y-1">
                <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
                  <span>Success Rate</span>
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-xl font-bold text-slate-100 font-mono">
                  {analytics.deliverySuccessRatePercent}%
                </div>
                <div className="text-[11px] text-slate-400 font-mono">
                  Exceptions: <span className="text-rose-400 font-semibold">{analytics.failedOrders}</span>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-sm space-y-1">
                <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
                  <span>Agent Capacity</span>
                  <Users className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-xl font-bold text-amber-400 font-mono">
                  {analytics.activeAgents} / {agents.length}
                </div>
                <div className="text-[11px] text-slate-400 font-mono">Active Delivery Roster</div>
              </div>
            </div>
          )}

          {/* Orders Status Breakdown */}
          {analytics?.ordersByStatus && (
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-3">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">State Machine Lifecycle Distribution</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-2 text-center">
                {Object.entries(analytics.ordersByStatus).map(([st, count]) => (
                  <div key={st} className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-[10px] font-mono text-slate-400 block truncate">{st}</span>
                    <span className="text-base font-bold font-mono text-slate-100 mt-0.5 block">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}


      {/* 2. Order Management View */}
      {activeTab === 'admin-orders' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <h2 className="text-xl font-bold text-slate-100">Order Management & Dispatch Console</h2>
              <p className="text-xs text-slate-400">Filter, inspect, auto-assign, or manually reassign delivery agents.</p>
            </div>

            {/* Filter by Status */}
            <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs">
              <Filter className="w-3.5 h-3.5 text-slate-400 ml-2" />
              <span className="text-slate-400 font-semibold">Filter:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1 text-xs focus:outline-none"
              >
                <option value="ALL">All Statuses</option>
                <option value="CREATED">CREATED</option>
                <option value="CONFIRMED">CONFIRMED</option>
                <option value="ASSIGNED">ASSIGNED</option>
                <option value="PICKED_UP">PICKED_UP</option>
                <option value="IN_TRANSIT">IN_TRANSIT</option>
                <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
                <option value="DELIVERED">DELIVERED</option>
                <option value="FAILED">FAILED</option>
                <option value="RESCHEDULED">RESCHEDULED</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Tracking #</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Route / Zones</th>
                  <th className="py-3 px-4">Charge</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Assigned Agent</th>
                  <th className="py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-semibold text-sky-400">{o.trackingNumber}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-200">{o.customerName}</div>
                      <div className="text-[11px] text-slate-400">{o.customerEmail}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-300">
                      {o.pickupZoneCode} → {o.dropZoneCode}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-400"><Currency amount={o.totalCharge} /></td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="py-3.5 px-4">
                      {o.assignedAgentName ? (
                        <div className="text-slate-200 font-semibold">{o.assignedAgentName}</div>
                      ) : (
                        <span className="text-rose-400 font-mono text-[11px] italic">Unassigned</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleAutoAssign(o.id)}
                          title="Trigger Intelligent Assignment Engine"
                          className="px-2 py-1 rounded bg-sky-950 text-sky-300 border border-sky-800 hover:bg-sky-900 text-[11px] font-semibold"
                        >
                          Auto Assign
                        </button>
                        <button
                          onClick={() => setManualAssignOrder(o)}
                          title="Manually assign agent"
                          className="px-2 py-1 rounded bg-purple-950 text-purple-300 border border-purple-800 hover:bg-purple-900 text-[11px] font-semibold"
                        >
                          Manual
                        </button>
                        <button
                          onClick={() => openTimeline(o)}
                          className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] border border-slate-700"
                        >
                          Timeline
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. Zones & Rate Cards Management View */}
      {activeTab === 'admin-zones' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Zones */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-sky-400" />
                <h3 className="text-lg font-bold text-slate-100">Logistics Zones & Pincodes</h3>
              </div>
              <button
                onClick={() => setIsZoneModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow-md shadow-sky-600/30 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Zone
              </button>
            </div>

            <div className="space-y-4">
              {zones.map((z) => (
                <div key={z.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-mono font-bold text-sky-400 text-sm">{z.code}</span>
                      <span className="ml-2 text-xs font-semibold text-slate-200">{z.name}</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                      ACTIVE
                    </span>
                  </div>

                  <div className="text-xs text-slate-400 font-mono">
                    Areas Mapped ({z.areas?.length || 0}):
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {z.areas?.map((a) => (
                      <span key={a.id} className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-300">
                        {a.pincode} - {a.areaName} ({a.city})
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Rate Cards */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Tag className="w-5 h-5 text-indigo-400" />
                <h3 className="text-lg font-bold text-slate-100">Rate Cards & Weight Slabs</h3>
              </div>
              <button
                onClick={() => setIsRateModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Rate Card
              </button>
            </div>

            <div className="space-y-4">
              {rateCards.map((rc) => (
                <div key={rc.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-mono font-bold text-indigo-400 text-sm">{rc.code}</span>
                      <div className="text-xs text-slate-300">{rc.name}</div>
                    </div>
                    <div className="text-right font-mono text-xs">
                      <span className="text-slate-400">Base: </span>
                      <span className="text-emerald-400 font-bold"><Currency amount={rc.baseRate} /></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
                    <span>Type: <strong className="text-sky-300">{rc.customerType}</strong></span>
                    <span>Movement: <strong className="text-purple-300">{rc.movementType}</strong></span>
                    <span>COD Fee: <strong className="text-amber-400">{rc.codSurchargePercentage}% (Min {formatINR(rc.codMinSurcharge)})</strong></span>
                  </div>

                  <div className="text-xs text-slate-400 font-mono pt-1">
                    Slabs ({rc.slabs?.length || 0}):
                    <div className="mt-1.5 space-y-1">
                      {rc.slabs?.map((s) => (
                        <div key={s.id} className="bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 flex justify-between text-[11px]">
                          <span>{s.minWeightKg}kg - {s.maxWeightKg}kg</span>
                          <span className="text-emerald-400 font-bold">{formatINR(s.ratePerKg)}/kg + {formatINR(s.flatExtraFee)} flat</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. Agent Roster View */}
      {activeTab === 'admin-agents' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div>
              <h2 className="text-xl font-bold text-slate-100">Delivery Agent Roster</h2>
              <p className="text-xs text-slate-400">Manage agent availability, vehicle types, home zones, and live GPS telemetry.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {agents.map((a) => (
              <div key={a.id} className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Truck className="w-5 h-5 text-amber-400" />
                    <div>
                      <h4 className="font-bold text-slate-200 text-sm">{a.fullName}</h4>
                      <p className="text-[11px] text-slate-400 font-mono">{a.email}</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border ${
                    a.status === 'AVAILABLE' ? 'bg-emerald-950 text-emerald-300 border-emerald-800' : 'bg-amber-950 text-amber-300 border-amber-800'
                  }`}>
                    {a.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-slate-900 p-3 rounded-xl border border-slate-800/80">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Vehicle</span>
                    <span className="text-slate-200 font-semibold">{a.vehicleType}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Workload</span>
                    <span className="text-amber-400 font-semibold">{a.currentWorkload} / {a.maxCapacity}</span>
                  </div>
                  <div className="col-span-2 pt-1 border-t border-slate-800">
                    <span className="text-[10px] text-slate-500 block">GPS Telemetry</span>
                    <span className="text-sky-400 text-[11px]">
                      {a.currentLatitude ? `${a.currentLatitude.toFixed(4)}, ${a.currentLongitude?.toFixed(4)}` : 'No GPS signal yet'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. System Audit Logs View */}
      {activeTab === 'admin-audit' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div>
              <h2 className="text-xl font-bold text-slate-100">System Audit Logs</h2>
              <p className="text-xs text-slate-400">Complete immutable platform audit trail for security & compliance.</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Actor</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Resource</th>
                  <th className="py-3 px-4">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/40">
                    <td className="py-3 px-4 text-slate-500">#{log.id}</td>
                    <td className="py-3 px-4 text-slate-400">{new Date(log.timestamp).toLocaleString()}</td>
                    <td className="py-3 px-4 text-slate-200">User #{log.actorId} ({log.actorRole})</td>
                    <td className="py-3 px-4 text-sky-400 font-bold">{log.action}</td>
                    <td className="py-3 px-4 text-slate-300">{log.resource}</td>
                    <td className="py-3 px-4 text-slate-400 text-[11px] truncate max-w-xs">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Manual Agent Assignment Modal */}
      {manualAssignOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-slate-100">Manual Agent Assignment</h3>
            <p className="text-xs text-slate-400 font-mono">Order #{manualAssignOrder.trackingNumber}</p>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Select Agent</label>
              <select
                value={selectedAgentId}
                onChange={(e) => setSelectedAgentId(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none"
              >
                <option value={0}>Select candidate agent...</option>
                {agents.map((ag) => (
                  <option key={ag.id} value={ag.id}>
                    {ag.fullName} ({ag.vehicleType}) - Workload: {ag.currentWorkload}/{ag.maxCapacity} [{ag.status}]
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setManualAssignOrder(null)}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-800 text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={handleManualAssign}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-purple-600 hover:bg-purple-500 text-white"
              >
                Assign Agent
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Timeline Modal */}
      {selectedTimelineOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl p-6 shadow-2xl relative max-h-[85vh] overflow-y-auto">
            <button
              onClick={() => setSelectedTimelineOrder(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              ✕
            </button>
            <h3 className="text-lg font-bold text-slate-100 mb-1">Order Timeline Audit History</h3>
            <p className="text-xs text-slate-400 font-mono mb-6">Tracking #{selectedTimelineOrder.trackingNumber}</p>
            <TimelineView events={timelineEvents} />
          </div>
        </div>
      )}

      {/* Create Zone Modal */}
      {isZoneModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <form onSubmit={handleCreateZone} className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-slate-100">Create New Zone</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Zone Code (e.g. ZONE_EAST)</label>
              <input
                type="text"
                required
                value={newZoneCode}
                onChange={(e) => setNewZoneCode(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Zone Name</label>
              <input
                type="text"
                required
                value={newZoneName}
                onChange={(e) => setNewZoneName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
              <input
                type="text"
                value={newZoneDesc}
                onChange={(e) => setNewZoneDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setIsZoneModalOpen(false)} className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-800 text-slate-300">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 text-xs font-semibold rounded-xl bg-sky-600 text-white">
                Save Zone
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create Rate Card Modal */}
      {isRateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <form onSubmit={handleCreateRateCard} className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-slate-100">Create New Rate Card</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Card Code</label>
              <input
                type="text"
                required
                value={newRateCode}
                onChange={(e) => setNewRateCode(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Card Name</label>
              <input
                type="text"
                required
                value={newRateName}
                onChange={(e) => setNewRateName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Customer Type</label>
                <select
                  value={newCustomerType}
                  onChange={(e) => setNewCustomerType(e.target.value as 'B2B' | 'B2C')}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs"
                >
                  <option value="B2C">B2C</option>
                  <option value="B2B">B2B</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Movement Type</label>
                <select
                  value={newMovementType}
                  onChange={(e) => setNewMovementType(e.target.value as 'INTRA_ZONE' | 'INTER_ZONE')}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs"
                >
                  <option value="INTRA_ZONE">INTRA_ZONE</option>
                  <option value="INTER_ZONE">INTER_ZONE</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Base Rate (₹)</label>
              <input
                type="number"
                step="0.5"
                required
                value={newBaseRate}
                onChange={(e) => setNewBaseRate(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs font-mono"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setIsRateModalOpen(false)} className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-800 text-slate-300">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 text-white">
                Save Rate Card
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
