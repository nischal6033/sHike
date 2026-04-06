import { apiClient } from './client';
import type { IHike, IHikeFilters } from '@shike/shared';

export const hikeApi = {
  async discoverHikes(filters: IHikeFilters) {
    const params = {
      lat: filters.latitude,
      lng: filters.longitude,
      radius: filters.radiusKm,
      difficulty: filters.difficulty,
      dateFrom: filters.dateFrom?.toISOString(),
      dateTo: filters.dateTo?.toISOString(),
      page: filters.page,
      limit: filters.limit,
    };
    const response = await apiClient.get<{ data: IHike[]; pagination: unknown }>('/hikes', { params });
    return response.data;
  },

  async getHike(hikeId: string) {
    const response = await apiClient.get<{ data: IHike }>(`/hikes/${hikeId}`);
    return response.data.data;
  },

  async createHike(data: Omit<IHike, '_id' | 'organizerId' | 'currentParticipants' | 'status' | 'createdAt' | 'updatedAt'> & {
    latitude: number; longitude: number;
  }) {
    const response = await apiClient.post<{ data: IHike }>('/hikes', data);
    return response.data.data;
  },

  async updateHike(hikeId: string, data: Partial<IHike>) {
    const response = await apiClient.put<{ data: IHike }>(`/hikes/${hikeId}`, data);
    return response.data.data;
  },

  async cancelHike(hikeId: string) {
    await apiClient.delete(`/hikes/${hikeId}`);
  },

  async joinHike(hikeId: string) {
    const response = await apiClient.post(`/hikes/${hikeId}/join`);
    return response.data;
  },

  async leaveHike(hikeId: string) {
    await apiClient.delete(`/hikes/${hikeId}/leave`);
  },

  async getParticipants(hikeId: string) {
    const response = await apiClient.get(`/hikes/${hikeId}/participants`);
    return response.data.data;
  },

  async approveParticipant(hikeId: string, userId: string) {
    await apiClient.put(`/hikes/${hikeId}/participants/${userId}/approve`);
  },

  async declineParticipant(hikeId: string, userId: string) {
    await apiClient.put(`/hikes/${hikeId}/participants/${userId}/decline`);
  },
};
