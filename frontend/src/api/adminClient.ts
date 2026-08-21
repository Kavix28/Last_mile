import { apiClient } from './apiClient';

export interface DashboardAnalyticsResponse {
  totalOrders: number;
  activeOrders: number;
  deliveredOrders: number;
  failedOrders: number;
  totalCustomers: number;
  activeAgents: number;
  totalRevenue: number;
  deliverySuccessRatePercent: number;
  avgDeliveryTimeHours: number;
  ordersByStatus: Record<string, number>;
}

export interface AuditLogResponse {
  id: number;
  actorId: number;
  actorRole: string;
  action: string;
  resource: string;
  details: string;
  timestamp: string;
  ipAddress: string;
}

export const adminClient = {
  getAnalytics: async (): Promise<DashboardAnalyticsResponse> => {
    const response = await apiClient.get<DashboardAnalyticsResponse>('/admin/analytics');
    return response.data;
  },

  getAuditLogs: async (): Promise<AuditLogResponse[]> => {
    const response = await apiClient.get<AuditLogResponse[]>('/admin/audit-logs');
    return response.data;
  },
};
