import { apiClient } from './apiClient';

export interface QuoteRequest {
  pickupPincode: string;
  dropPincode: string;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  actualWeightKg: number;
  customerType?: 'B2B' | 'B2C';
  isCod?: boolean;
  codAmount?: number;
}

export interface QuoteResponse {
  quoteId: string;
  pickupZone: string;
  dropZone: string;
  movementType: 'INTRA_ZONE' | 'INTER_ZONE';
  actualWeight: number;
  volumetricWeight: number;
  chargeableWeight: number;
  rateCard: string;
  baseCharge: number;
  codSurcharge: number;
  totalCharge: number;
  currency: string;
  expiresAt: string;
}

export const pricingClient = {
  calculateQuote: async (data: QuoteRequest): Promise<QuoteResponse> => {
    const response = await apiClient.post<QuoteResponse>('/pricing/quotes', data);
    return response.data;
  },
};
