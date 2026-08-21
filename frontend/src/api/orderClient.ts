import { apiClient } from './apiClient';
import { QuoteResponse } from './pricingClient';

export type OrderStatus =
  | 'CREATED'
  | 'CONFIRMED'
  | 'ASSIGNED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'FAILED'
  | 'RESCHEDULED';

export interface CreateOrderRequest {
  senderName: string;
  senderPhone: string;
  senderAddress: string;
  senderPincode: string;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  recipientPincode: string;
  isCod?: boolean;
  codAmount?: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  actualWeightKg: number;
  declaredValue?: number;
  description?: string;
  itemCategory?: string;
  quoteId?: string;
}

export interface OrderResponse {
  id: number;
  trackingNumber: string;
  customerId: number;
  customerName: string;
  customerEmail: string;
  senderName: string;
  senderPhone: string;
  senderAddress: string;
  senderPincode: string;
  pickupZoneCode: string;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  recipientPincode: string;
  dropZoneCode: string;
  isCod: boolean;
  codAmount: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  actualWeightKg: number;
  volumetricWeightKg: number;
  chargeableWeightKg: number;
  totalCharge: number;
  currency: string;
  pricingSnapshot?: QuoteResponse;
  status: OrderStatus;
  paymentStatus: 'PREPAID' | 'COD_PENDING' | 'COD_COLLECTED';
  assignedAgentId?: number;
  assignedAgentName?: string;
  assignedAgentPhone?: string;
  currentAttemptCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface TrackingEventResponse {
  id: number;
  orderId: number;
  previousStatus?: OrderStatus;
  newStatus: OrderStatus;
  actorId: number;
  actorRole: string;
  timestamp: string;
  reason?: string;
  metadata?: string;
}

export interface RescheduleOrderRequest {
  requestedDate: string; // YYYY-MM-DD
  requestedTimeWindow: string;
  customerNote?: string;
}

export const orderClient = {
  createOrder: async (data: CreateOrderRequest): Promise<OrderResponse> => {
    const response = await apiClient.post<OrderResponse>('/orders', data);
    return response.data;
  },

  confirmOrder: async (id: number): Promise<OrderResponse> => {
    const response = await apiClient.post<OrderResponse>(`/orders/${id}/confirm`);
    return response.data;
  },

  getOrderById: async (id: number): Promise<OrderResponse> => {
    const response = await apiClient.get<OrderResponse>(`/orders/${id}`);
    return response.data;
  },

  getOrderByTrackingNumber: async (trackingNumber: string): Promise<OrderResponse> => {
    const response = await apiClient.get<OrderResponse>(`/orders/tracking/${trackingNumber}`);
    return response.data;
  },

  getTimeline: async (id: number): Promise<TrackingEventResponse[]> => {
    const response = await apiClient.get<TrackingEventResponse[]>(`/orders/${id}/timeline`);
    return response.data;
  },

  updateStatus: async (id: number, newStatus: OrderStatus, reason?: string, metadata?: string): Promise<OrderResponse> => {
    const response = await apiClient.post<OrderResponse>(`/orders/${id}/status`, { newStatus, reason, metadata });
    return response.data;
  },

  autoAssign: async (id: number): Promise<OrderResponse> => {
    const response = await apiClient.post<OrderResponse>(`/orders/${id}/auto-assign`);
    return response.data;
  },

  manualAssign: async (id: number, agentId: number, reason?: string): Promise<OrderResponse> => {
    const response = await apiClient.post<OrderResponse>(`/orders/${id}/assign`, null, {
      params: { agentId, reason }
    });
    return response.data;
  },

  reschedule: async (id: number, data: RescheduleOrderRequest): Promise<OrderResponse> => {
    const response = await apiClient.post<OrderResponse>(`/orders/${id}/reschedule`, data);
    return response.data;
  },

  getOrders: async (filters?: { status?: OrderStatus; customerId?: number; agentId?: number }): Promise<OrderResponse[]> => {
    const response = await apiClient.get<OrderResponse[]>('/orders', { params: filters });
    return response.data;
  },
};
