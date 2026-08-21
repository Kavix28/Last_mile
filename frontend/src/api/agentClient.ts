import { apiClient } from './apiClient';
import { OrderResponse } from './orderClient';

export interface AgentResponse {
  id: number;
  userId: number;
  fullName: string;
  email: string;
  phone?: string;
  vehicleType: string;
  active: boolean;
  status: 'AVAILABLE' | 'UNAVAILABLE' | 'ON_DELIVERY';
  maxCapacity: number;
  currentWorkload: number;
  homeZoneCode?: string;
  currentLatitude?: number;
  currentLongitude?: number;
  lastLocationUpdate?: string;
}

export const agentClient = {
  updateAvailability: async (agentId: number, status: 'AVAILABLE' | 'UNAVAILABLE'): Promise<AgentResponse> => {
    const response = await apiClient.post<AgentResponse>(`/agents/${agentId}/availability`, { status });
    return response.data;
  },

  updateLocation: async (agentId: number, latitude: number, longitude: number, speed?: number, heading?: number): Promise<AgentResponse> => {
    const response = await apiClient.post<AgentResponse>(`/agents/${agentId}/location`, { latitude, longitude, speed, heading });
    return response.data;
  },

  getAgents: async (): Promise<AgentResponse[]> => {
    const response = await apiClient.get<AgentResponse[]>('/agents');
    return response.data;
  },

  getAgentById: async (id: number): Promise<AgentResponse> => {
    const response = await apiClient.get<AgentResponse>(`/agents/${id}`);
    return response.data;
  },

  getAgentDeliveries: async (id: number): Promise<OrderResponse[]> => {
    const response = await apiClient.get<OrderResponse[]>(`/agents/${id}/deliveries`);
    return response.data;
  },
};
