import React, { useState, useEffect } from 'react';
import { adminClient, DashboardAnalyticsResponse, AuditLogResponse } from '../api/adminClient';
import { orderClient, OrderResponse, OrderStatus, TrackingEventResponse } from '../api/orderClient';
import { agentClient, AgentResponse } from '../api/agentClient';
import { zoneClient, ZoneResponse } from '../api/zoneClient';
import { rateCardClient, RateCardResponse } from '../api/rateCardClient';
import { StatusBadge } from '../components/StatusBadge';
import { TimelineView } from '../components/TimelineView';
import { Currency } from '../components/Currency';
import { formatINR } from '../utils/currency';
import {
  BarChart3, Users, Truck, IndianRupee, CheckCircle, MapPin,
  Tag, RefreshCw, Plus, Filter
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

  const [manualAssignOrder, setManualAssignOrder] = useState<OrderResponse | null>(null);
  const [selectedAgentId, setSelectedAgentId] = useState<number>(0);
  const [selectedTimelineOrder, setSelectedTimelineOrder] = useState<OrderResponse | null>(null);
  const [timelineEvents, setTimelineEvents] = useState<TrackingEventResponse[]>([]);

  const [isZoneModalOpen, setIsZoneModalOpen] = useState<boolean>(false);
  const [newZoneCode, setNewZoneCode] = useState<string>('');
  const [newZoneName, setNewZoneName] = useState<string>('');
  const [newZoneDesc, setNewZoneDesc] = useState<string>('');

  const [isRateModalOpen, setIsRateModalOpen] = useState<boolean>(false);
  const [newRateCode, setNewRateCode] = useState<string>('');
  const [newRateName, setNewRateName] = useState<string>('');
  const [newCustomerType, setNewCustomerType] = useState<'B2B' | 'B2C'>('B2C');
  const [newMovementType, setNewMovementType] = useState<'INTRA_ZONE' | 'INTER_ZONE'>('INTRA_ZONE');
  const [newBaseRate, setNewBaseRate] = useState<number>(15.0);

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

  useEffect(() => { fetchAllData(); }, [activeTab]);

  const handleManualAssign = async () => {
    if (!manualAssignOrder || !selectedAgentId) return;
    try {
      await orderClient.manualAssign(manualAssignOrder.id, selectedAgentId, 'Manually assigned via Admin Console');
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
      setNewZoneCode(''); setNewZoneName(''); setNewZoneDesc('');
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
        code: newRateCode, name: newRateName,
        customerType: newCustomerType, movementType: newMovementType,
        baseRate: newBaseRate, minWeightKg: 0.5,
        codSurchargePercentage: 2.5, codMinSurcharge: 2.0,
        slabs: [{ minWeightKg: 0.0, maxWeightKg: 10.0, ratePerKg: 2.0, flatExtraFee: 0.0 }]
      });
      setIsRateModalOpen(false);
      setNewRateCode(''); setNewRateName('');
      fetchAllData();
      alert('Rate card created successfully!');
    } catch (err) {
      alert('Create rate card failed: ' + (err as Error).message);
    }
  };

  const filteredOrders = orders.filter((o) => statusFilter === 'ALL' || o.status === statusFilter);

  const fieldClass = "w-full px-3 py-2 rounded-md bg-white border border-slate-300 text-slate-900 text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none";
  const labelClass = "block text-xs font-medium text-slate-700 mb-1";
  const modalBtnCancel = "px-3.5 py-1.5 text-xs font-medium rounded-md bg-white text-slate-700 border border-slate-300 hover:bg-slate-50";
  const modalBtnPrimary = "px-3.5 py-1.5 text-xs font-semibold rounded-md bg-slate-900 hover:bg-slate-800 text-white";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

      {/* 1. Analytics Dashboard */}
      {(activeTab === 'admin-dashboard' || !activeTab) && (
        <div className="space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div>
              <h2 className="text-base font-bold text-slate-900">Operational Analytics Overview</h2>
              <p className="text-xs text-slate-500">Live operational metrics aggregated directly from backend relational database.</p>
            </div>
            <button
              onClick={fetchAllData}
              className="px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 text-slate-700 text-xs flex items-center gap-1.5 border border-slate-300 font-medium transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh Analytics
            </button>
          </div>

          {analytics && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm">
                <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
                  <span>Total Orders</span>
                  <BarChart3 className="w-4 h-4 text-blue-500" />
                </div>
                <div className="text-2xl font-bold text-slate-900 font-mono">{analytics.totalOrders}</div>
                <div className="text-[11px] text-slate-500 font-mono mt-1">
                  Active: <span className="text-blue-600 font-semibold">{analytics.activeOrders}</span> | Delivered: <span className="text-emerald-600 font-semibold">{analytics.deliveredOrders}</span>
                </div>
              </div>

              <div className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm">
                <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
                  <span>Total Platform Revenue</span>
                  <IndianRupee className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-bold text-emerald-700 font-mono">
                  <Currency amount={analytics.totalRevenue} />
                </div>
                <div className="text-[11px] text-slate-500 font-mono mt-1">Financial Snapshots Locked</div>
              </div>

              <div className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm">
                <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
                  <span>Delivery Success Rate</span>
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-bold text-slate-900 font-mono">{analytics.deliverySuccessRatePercent}%</div>
                <div className="text-[11px] text-slate-500 font-mono mt-1">
                  Failed Orders: <span className="text-rose-600 font-semibold">{analytics.failedOrders}</span>
                </div>
              </div>

              <div className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm">
                <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
                  <span>Available Delivery Agents</span>
                  <Users className="w-4 h-4 text-amber-600" />
                </div>
                <div className="text-2xl font-bold text-amber-700 font-mono">{analytics.activeAgents} / {agents.length}</div>
                <div className="text-[11px] text-slate-500 font-mono mt-1">Active Roster Online</div>
              </div>
            </div>
          )}

          {analytics?.ordersByStatus && (
            <div className="bg-white border border-slate-200 p-5 rounded-lg shadow-sm">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono mb-3">Orders Distribution by State Machine Lifecycle</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-9 gap-2 text-center">
                {Object.entries(analytics.ordersByStatus).map(([st, count]) => (
                  <div key={st} className="bg-slate-50 p-2.5 rounded-md border border-slate-200">
                    <span className="text-[10px] font-mono text-slate-500 block truncate font-medium">{st}</span>
                    <span className="text-lg font-bold font-mono text-slate-900 mt-0.5 block">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. Order Management */}
      {activeTab === 'admin-orders' && (
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200">
            <div>
              <h2 className="text-base font-bold text-slate-900">Order Management & Dispatch</h2>
              <p className="text-xs text-slate-500">Filter, inspect, auto-assign, or manually reassign delivery agents.</p>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-white border border-slate-300 text-slate-800 rounded-md px-2.5 py-1.5 text-xs focus:border-blue-500 focus:outline-none"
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

          {isLoading ? (
            <div className="p-12 text-center text-slate-500 text-xs">Loading orders...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr className="text-slate-600 uppercase tracking-wider text-[10px] font-mono font-semibold">
                    <th className="py-3 px-4">Tracking #</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Route</th>
                    <th className="py-3 px-4 text-right">Charge</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Assigned Agent</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 font-mono font-semibold text-blue-700">{o.trackingNumber}</td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{o.customerName}</div>
                        <div className="text-[11px] text-slate-500">{o.customerEmail}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-600">{o.pickupZoneCode} → {o.dropZoneCode}</td>
                      <td className="py-3 px-4 font-mono font-bold text-emerald-700 text-right"><Currency amount={o.totalCharge} /></td>
                      <td className="py-3 px-4"><StatusBadge status={o.status} /></td>
                      <td className="py-3 px-4">
                        {o.assignedAgentName
                          ? <span className="font-semibold text-slate-800">{o.assignedAgentName}</span>
                          : <span className="text-rose-600 font-mono text-[11px] italic">Unassigned</span>}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button onClick={() => handleAutoAssign(o.id)} className="px-2 py-1 rounded bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 text-[11px] font-semibold transition-colors">
                            Auto Assign
                          </button>
                          <button onClick={() => setManualAssignOrder(o)} className="px-2 py-1 rounded bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 text-[11px] font-semibold transition-colors">
                            Manual
                          </button>
                          <button onClick={() => openTimeline(o)} className="px-2 py-1 rounded bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 text-[11px] transition-colors">
                            Timeline
                          </button>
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

      {/* 3. Zones & Rate Cards */}
      {activeTab === 'admin-zones' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Zones */}
          <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-500" />
                <h3 className="text-sm font-bold text-slate-900">Logistics Zones & Pincodes</h3>
              </div>
              <button
                onClick={() => setIsZoneModalOpen(true)}
                className="px-3 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> Add Zone
              </button>
            </div>

            <div className="p-4 space-y-3">
              {zones.map((z) => (
                <div key={z.id} className="bg-slate-50 p-4 rounded-md border border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <span className="font-mono font-bold text-blue-700 text-sm">{z.code}</span>
                      <span className="ml-2 text-xs font-semibold text-slate-700">{z.name}</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-sm bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">
                      ACTIVE
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono mb-1.5 uppercase font-semibold">Areas ({z.areas?.length || 0})</div>
                  <div className="flex flex-wrap gap-1.5">
                    {z.areas?.map((a) => (
                      <span key={a.id} className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] text-slate-700 font-mono">
                        {a.pincode} — {a.areaName}, {a.city}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Rate Cards */}
          <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-slate-500" />
                <h3 className="text-sm font-bold text-slate-900">Rate Cards & Weight Slabs</h3>
              </div>
              <button
                onClick={() => setIsRateModalOpen(true)}
                className="px-3 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> Add Rate Card
              </button>
            </div>

            <div className="p-4 space-y-3">
              {rateCards.map((rc) => (
                <div key={rc.id} className="bg-slate-50 p-4 rounded-md border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-mono font-bold text-indigo-700 text-sm">{rc.code}</span>
                      <div className="text-xs text-slate-700 mt-0.5">{rc.name}</div>
                    </div>
                    <div className="text-right font-mono text-xs">
                      <span className="text-slate-500">Base: </span>
                      <span className="text-emerald-700 font-bold"><Currency amount={rc.baseRate} /></span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-[11px] font-mono text-slate-600">
                    <span>Type: <strong className="text-blue-700">{rc.customerType}</strong></span>
                    <span>Movement: <strong className="text-purple-700">{rc.movementType}</strong></span>
                    <span>COD: <strong className="text-amber-700">{rc.codSurchargePercentage}% (min {formatINR(rc.codMinSurcharge)})</strong></span>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 font-mono mb-1.5 uppercase font-semibold">Weight Slabs ({rc.slabs?.length || 0})</div>
                    {rc.slabs?.map((s) => (
                      <div key={s.id} className="bg-white px-3 py-1.5 rounded border border-slate-200 flex justify-between text-[11px] font-mono mb-1">
                        <span className="text-slate-700">{s.minWeightKg}kg – {s.maxWeightKg}kg</span>
                        <span className="text-emerald-700 font-bold">{formatINR(s.ratePerKg)}/kg + {formatINR(s.flatExtraFee)} flat</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. Agent Roster */}
      {activeTab === 'admin-agents' && (
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-base font-bold text-slate-900">Delivery Agent Roster</h2>
            <p className="text-xs text-slate-500">Manage agent availability, vehicle types, home zones, and GPS telemetry.</p>
          </div>
          <div className="p-5">
            {isLoading ? (
              <div className="p-12 text-center text-slate-500 text-xs">Loading agents...</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {agents.map((a) => (
                  <div key={a.id} className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-3 hover:border-slate-300 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="p-1.5 bg-white border border-slate-200 rounded-md">
                          <Truck className="w-4 h-4 text-amber-600" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">{a.fullName}</h4>
                          <p className="text-[11px] text-slate-500 font-mono">{a.email}</p>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded border font-mono ${
                        a.status === 'AVAILABLE'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {a.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                      <div className="bg-white p-2.5 rounded-md border border-slate-200">
                        <span className="text-[10px] text-slate-500 block font-bold uppercase mb-0.5">Vehicle</span>
                        <span className="text-slate-800 font-semibold">{a.vehicleType}</span>
                      </div>
                      <div className="bg-white p-2.5 rounded-md border border-slate-200">
                        <span className="text-[10px] text-slate-500 block font-bold uppercase mb-0.5">Workload</span>
                        <span className="text-amber-700 font-semibold">{a.currentWorkload} / {a.maxCapacity}</span>
                      </div>
                      <div className="col-span-2 bg-white p-2.5 rounded-md border border-slate-200">
                        <span className="text-[10px] text-slate-500 block font-bold uppercase mb-0.5">GPS Telemetry</span>
                        <span className="text-blue-600 text-[11px]">
                          {a.currentLatitude
                            ? `${a.currentLatitude.toFixed(4)}, ${a.currentLongitude?.toFixed(4)}`
                            : 'No GPS signal yet'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. Audit Logs */}
      {activeTab === 'admin-audit' && (
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-base font-bold text-slate-900">System Audit Logs</h2>
            <p className="text-xs text-slate-500">Complete immutable platform audit trail for security & compliance.</p>
          </div>
          {isLoading ? (
            <div className="p-12 text-center text-slate-500 text-xs">Loading audit logs...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr className="text-slate-600 uppercase tracking-wider text-[10px] font-mono font-semibold">
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Actor</th>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Resource</th>
                    <th className="py-3 px-4">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 text-slate-400">#{log.id}</td>
                      <td className="py-3 px-4 text-slate-600">{new Date(log.timestamp).toLocaleString()}</td>
                      <td className="py-3 px-4 text-slate-700">User #{log.actorId} ({log.actorRole})</td>
                      <td className="py-3 px-4 text-blue-700 font-bold">{log.action}</td>
                      <td className="py-3 px-4 text-slate-700">{log.resource}</td>
                      <td className="py-3 px-4 text-slate-500 text-[11px] truncate max-w-xs">{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* --- Modals --- */}

      {/* Manual Assign Modal */}
      {manualAssignOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white border border-slate-200 rounded-lg w-full max-w-md p-5 shadow-lg space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Manual Agent Assignment</h3>
            <p className="text-xs text-slate-500 font-mono">Order #{manualAssignOrder.trackingNumber}</p>
            <div>
              <label className={labelClass}>Select Delivery Agent</label>
              <select
                value={selectedAgentId}
                onChange={(e) => setSelectedAgentId(Number(e.target.value))}
                className={fieldClass}
              >
                <option value={0}>Select candidate agent...</option>
                {agents.map((ag) => (
                  <option key={ag.id} value={ag.id}>
                    {ag.fullName} ({ag.vehicleType}) — {ag.currentWorkload}/{ag.maxCapacity} loads [{ag.status}]
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2.5 pt-1">
              <button onClick={() => setManualAssignOrder(null)} className={modalBtnCancel}>Cancel</button>
              <button onClick={handleManualAssign} className={modalBtnPrimary}>Assign Agent</button>
            </div>
          </div>
        </div>
      )}

      {/* Timeline Modal */}
      {selectedTimelineOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white border border-slate-200 rounded-lg w-full max-w-2xl p-5 shadow-lg relative max-h-[85vh] overflow-y-auto">
            <button onClick={() => setSelectedTimelineOrder(null)} className="absolute top-4 right-4 p-1 rounded text-slate-500 hover:text-slate-900 hover:bg-slate-100 text-sm">✕</button>
            <h3 className="text-sm font-bold text-slate-900 mb-0.5">Order Timeline Audit History</h3>
            <p className="text-xs text-slate-500 font-mono mb-4">Tracking #{selectedTimelineOrder.trackingNumber}</p>
            <TimelineView events={timelineEvents} />
          </div>
        </div>
      )}

      {/* Create Zone Modal */}
      {isZoneModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <form onSubmit={handleCreateZone} className="bg-white border border-slate-200 rounded-lg w-full max-w-md p-5 shadow-lg space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Create New Zone</h3>
            <div>
              <label className={labelClass}>Zone Code (e.g. ZONE_EAST)</label>
              <input type="text" required value={newZoneCode} onChange={(e) => setNewZoneCode(e.target.value)} className={fieldClass + " font-mono"} />
            </div>
            <div>
              <label className={labelClass}>Zone Name</label>
              <input type="text" required value={newZoneName} onChange={(e) => setNewZoneName(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>Description</label>
              <input type="text" value={newZoneDesc} onChange={(e) => setNewZoneDesc(e.target.value)} className={fieldClass} />
            </div>
            <div className="flex justify-end gap-2.5 pt-1">
              <button type="button" onClick={() => setIsZoneModalOpen(false)} className={modalBtnCancel}>Cancel</button>
              <button type="submit" className={modalBtnPrimary}>Save Zone</button>
            </div>
          </form>
        </div>
      )}

      {/* Create Rate Card Modal */}
      {isRateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <form onSubmit={handleCreateRateCard} className="bg-white border border-slate-200 rounded-lg w-full max-w-md p-5 shadow-lg space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Create New Rate Card</h3>
            <div>
              <label className={labelClass}>Card Code</label>
              <input type="text" required value={newRateCode} onChange={(e) => setNewRateCode(e.target.value)} className={fieldClass + " font-mono"} />
            </div>
            <div>
              <label className={labelClass}>Card Name</label>
              <input type="text" required value={newRateName} onChange={(e) => setNewRateName(e.target.value)} className={fieldClass} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Customer Type</label>
                <select value={newCustomerType} onChange={(e) => setNewCustomerType(e.target.value as 'B2B' | 'B2C')} className={fieldClass}>
                  <option value="B2C">B2C</option>
                  <option value="B2B">B2B</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Movement Type</label>
                <select value={newMovementType} onChange={(e) => setNewMovementType(e.target.value as 'INTRA_ZONE' | 'INTER_ZONE')} className={fieldClass}>
                  <option value="INTRA_ZONE">INTRA_ZONE</option>
                  <option value="INTER_ZONE">INTER_ZONE</option>
                </select>
              </div>
            </div>
            <div>
              <label className={labelClass}>Base Rate (₹)</label>
              <input type="number" step="0.5" required value={newBaseRate} onChange={(e) => setNewBaseRate(Number(e.target.value))} className={fieldClass + " font-mono"} />
            </div>
            <div className="flex justify-end gap-2.5 pt-1">
              <button type="button" onClick={() => setIsRateModalOpen(false)} className={modalBtnCancel}>Cancel</button>
              <button type="submit" className={modalBtnPrimary}>Save Rate Card</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
