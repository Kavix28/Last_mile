import { apiClient } from './apiClient';

export interface ZoneAreaResponse {
  id: number;
  zoneId: number;
  pincode: string;
  areaName: string;
  city: string;
  state: string;
  latitude?: number;
  longitude?: number;
  active: boolean;
}

export interface ZoneResponse {
  id: number;
  code: string;
  name: string;
  description?: string;
  active: boolean;
  areas: ZoneAreaResponse[];
}

export interface CreateZoneRequest {
  code: string;
  name: string;
  description?: string;
  active?: boolean;
}

export interface CreateZoneAreaRequest {
  pincode: string;
  areaName: string;
  city: string;
  state: string;
  latitude?: number;
  longitude?: number;
}

export const zoneClient = {
  getZones: async (): Promise<ZoneResponse[]> => {
    const response = await apiClient.get<ZoneResponse[]>('/zones');
    return response.data;
  },

  createZone: async (data: CreateZoneRequest): Promise<ZoneResponse> => {
    const response = await apiClient.post<ZoneResponse>('/zones', data);
    return response.data;
  },

  addZoneArea: async (zoneId: number, data: CreateZoneAreaRequest): Promise<ZoneAreaResponse> => {
    const response = await apiClient.post<ZoneAreaResponse>(`/zones/${zoneId}/areas`, data);
    return response.data;
  },
};
