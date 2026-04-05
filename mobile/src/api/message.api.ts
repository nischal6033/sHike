import { apiClient } from './client';

export const messageApi = {
  async getConversationList() {
    const response = await apiClient.get('/messages/conversations');
    return response.data.data;
  },

  async getConversation(userId: string, page = 1, limit = 50) {
    const response = await apiClient.get(`/messages/conversations/${userId}`, {
      params: { page, limit },
    });
    return response.data;
  },

  async sendMessage(data: {
    recipientId?: string;
    hikeId?: string;
    encryptedContent: string;
    nonce: string;
    groupEncryptedKeys?: Record<string, string>;
  }) {
    const response = await apiClient.post('/messages', data);
    return response.data.data;
  },

  async deleteMessage(messageId: string) {
    await apiClient.delete(`/messages/${messageId}`);
  },

  async markRead(senderId: string) {
    await apiClient.put(`/messages/read/${senderId}`);
  },
};
