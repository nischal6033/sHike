import { create } from 'zustand';
import { authApi } from '../api/auth.api';
import { userApi } from '../api/user.api';
import { keychainService } from '../services/keychain.service';
import { cryptoService } from '../services/crypto.service';
import { socketService } from '../services/socket.service';
import type { IUser } from '@shike/shared';

interface AuthState {
  user: IUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  // Actions
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<{ requiresTwoFactor: boolean; challengeToken?: string }>;
  loginWithTwoFactor: (challengeToken: string, code: string) => Promise<void>;
  register: (email: string, password: string, firstName: string, lastName: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: Partial<IUser>) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  initialize: async () => {
    const token = await keychainService.getAccessToken();
    if (!token) {
      set({ isAuthenticated: false, isLoading: false });
      return;
    }
    set({ isLoading: true });
    try {
      // Fetch own profile using the stored token
      const profile = await userApi.getProfile('me');
      await onAuthSuccess(token);
      set({ user: profile, isAuthenticated: true, isLoading: false });
    } catch {
      await keychainService.clearTokens();
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const result = await authApi.login(email, password);
      if (result.requiresTwoFactor) {
        set({ isLoading: false });
        return { requiresTwoFactor: true, challengeToken: result.challengeToken };
      }
      await keychainService.saveTokens(result.accessToken, result.refreshToken);
      await onAuthSuccess(result.accessToken);
      set({ isAuthenticated: true, isLoading: false });
      return { requiresTwoFactor: false };
    } catch (err) {
      const message = extractErrorMessage(err);
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  loginWithTwoFactor: async (challengeToken, code) => {
    set({ isLoading: true, error: null });
    try {
      const tokens = await authApi.twoFactorLogin(challengeToken, code);
      await keychainService.saveTokens(tokens.accessToken, tokens.refreshToken);
      await onAuthSuccess(tokens.accessToken);
      set({ isAuthenticated: true, isLoading: false });
    } catch (err) {
      const message = extractErrorMessage(err);
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  register: async (email, password, firstName, lastName) => {
    set({ isLoading: true, error: null });
    try {
      await authApi.register({ email, password, firstName, lastName });
      set({ isLoading: false });
    } catch (err) {
      const message = extractErrorMessage(err);
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  logout: async () => {
    const refreshToken = await keychainService.getRefreshToken();
    if (refreshToken) {
      try { await authApi.logout(refreshToken); } catch { /* ignore */ }
    }
    socketService.disconnect();
    await keychainService.clearTokens();
    set({ user: null, isAuthenticated: false });
  },

  updateUser: (updates) => {
    const current = get().user;
    if (current) set({ user: { ...current, ...updates } });
  },

  clearError: () => set({ error: null }),
}));

async function onAuthSuccess(accessToken: string): Promise<void> {
  // Connect socket
  socketService.connect(accessToken);
  // Ensure E2E crypto keys are initialised
  const publicKey = await cryptoService.initializeKeys();
  // Upload public key to server (idempotent)
  try { await userApi.uploadPublicKey(publicKey); } catch { /* non-fatal */ }
}

function extractErrorMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'response' in err) {
    const axiosErr = err as { response?: { data?: { message?: string } } };
    return axiosErr.response?.data?.message ?? 'An error occurred';
  }
  return 'An error occurred';
}
