import { apiClient } from './client';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export const authApi = {
  async register(data: { email: string; password: string; firstName: string; lastName: string }) {
    const response = await apiClient.post<{ data: { userId: string }; message: string }>('/auth/register', data);
    return response.data;
  },

  async login(email: string, password: string) {
    const response = await apiClient.post<{
      data: AuthTokens & { requiresTwoFactor?: boolean; challengeToken?: string };
    }>('/auth/login', { email, password });
    return response.data.data;
  },

  async twoFactorLogin(challengeToken: string, code: string) {
    const response = await apiClient.post<{ data: AuthTokens }>('/auth/2fa/login', { challengeToken, code });
    return response.data.data;
  },

  async logout(refreshToken: string) {
    await apiClient.post('/auth/logout', { refreshToken });
  },

  async forgotPassword(email: string) {
    await apiClient.post('/auth/forgot-password', { email });
  },

  async sendPhoneOtp(phone: string) {
    await apiClient.post('/auth/phone/send-otp', { phone });
  },

  async verifyPhoneOtp(phone: string, code: string) {
    await apiClient.post('/auth/phone/verify-otp', { phone, code });
  },

  async enableTwoFactor() {
    const response = await apiClient.post<{ data: { otpauthUrl: string } }>('/auth/2fa/enable');
    return response.data.data;
  },

  async confirmTwoFactor(code: string) {
    await apiClient.post('/auth/2fa/confirm', { code });
  },
};
