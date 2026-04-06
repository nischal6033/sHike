import { apiClient } from './client';

export const userApi = {
  async getProfile(userId: string) {
    const response = await apiClient.get(`/users/${userId}`);
    return response.data.data;
  },

  async updateProfile(data: {
    firstName?: string;
    lastName?: string;
    bio?: string;
    skillLevel?: string;
    interests?: string[];
    dateOfBirth?: string;
    location?: { latitude: number; longitude: number };
  }) {
    const response = await apiClient.put('/users/me', data);
    return response.data.data;
  },

  async getPublicKey(userId: string): Promise<string> {
    const response = await apiClient.get<{ data: { publicKey: string } }>(`/users/${userId}/public-key`);
    return response.data.data.publicKey;
  },

  async uploadPublicKey(publicKey: string) {
    await apiClient.post('/users/me/public-key', { publicKey });
  },

  async getEmergencyContacts() {
    const response = await apiClient.get('/users/me/emergency-contacts');
    return response.data.data;
  },

  async addEmergencyContact(data: { name: string; phone: string; relationship: string }) {
    const response = await apiClient.post('/users/me/emergency-contacts', data);
    return response.data.data;
  },

  async deleteEmergencyContact(contactId: string) {
    await apiClient.delete(`/users/me/emergency-contacts/${contactId}`);
  },

  async getRatings(userId: string, page = 1) {
    const response = await apiClient.get(`/ratings/users/${userId}`, { params: { page } });
    return response.data;
  },

  async submitRating(data: { ratedUserId: string; hikeId: string; rating: number; review?: string }) {
    const response = await apiClient.post('/ratings', data);
    return response.data.data;
  },
};
