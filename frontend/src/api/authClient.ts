import { apiClient } from './apiClient';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  role: 'CUSTOMER' | 'DELIVERY_AGENT' | 'ADMIN';
  companyName?: string;
  customerType?: 'B2B' | 'B2C';
  defaultAddress?: string;
  pincode?: string;
  vehicleType?: string;
}

export interface AuthResponse {
  token: string;
  type: string;
  userId: number;
  email: string;
  fullName: string;
  role: 'CUSTOMER' | 'DELIVERY_AGENT' | 'ADMIN';
  customerId?: number;
  agentId?: number;
}

export interface UserProfileResponse {
  id: number;
  email: string;
  fullName: string;
  phone?: string;
  role: 'CUSTOMER' | 'DELIVERY_AGENT' | 'ADMIN';
  customerId?: number;
  customerType?: 'B2B' | 'B2C';
  companyName?: string;
  agentId?: number;
  vehicleType?: string;
  agentStatus?: string;
}

export const authClient = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/login', data);
    return response.data;
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/register', data);
    return response.data;
  },

  getProfile: async (): Promise<UserProfileResponse> => {
    const response = await apiClient.get<UserProfileResponse>('/auth/me');
    return response.data;
  },
};
