import { apiClient } from './apiClient';

export interface RateSlabResponse {
  id: number;
  rateCardId: number;
  minWeightKg: number;
  maxWeightKg: number;
  ratePerKg: number;
  flatExtraFee: number;
}

export interface RateCardResponse {
  id: number;
  code: string;
  name: string;
  customerType: 'B2B' | 'B2C';
  movementType: 'INTRA_ZONE' | 'INTER_ZONE';
  baseRate: number;
  minWeightKg: number;
  codSurchargePercentage: number;
  codMinSurcharge: number;
  active: boolean;
  slabs: RateSlabResponse[];
}

export interface CreateRateCardRequest {
  code: string;
  name: string;
  customerType: 'B2B' | 'B2C';
  movementType: 'INTRA_ZONE' | 'INTER_ZONE';
  baseRate: number;
  minWeightKg: number;
  codSurchargePercentage?: number;
  codMinSurcharge?: number;
  slabs?: {
    minWeightKg: number;
    maxWeightKg: number;
    ratePerKg: number;
    flatExtraFee?: number;
  }[];
}

export const rateCardClient = {
  getRateCards: async (): Promise<RateCardResponse[]> => {
    const response = await apiClient.get<RateCardResponse[]>('/rate-cards');
    return response.data;
  },

  createRateCard: async (data: CreateRateCardRequest): Promise<RateCardResponse> => {
    const response = await apiClient.post<RateCardResponse>('/rate-cards', data);
    return response.data;
  },

  addRateSlab: async (cardId: number, slabData: { minWeightKg: number; maxWeightKg: number; ratePerKg: number; flatExtraFee?: number }): Promise<RateSlabResponse> => {
    const response = await apiClient.post<RateSlabResponse>(`/rate-cards/${cardId}/slabs`, slabData);
    return response.data;
  },
};
