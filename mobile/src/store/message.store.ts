import { create } from 'zustand';
import { messageApi } from '../api/message.api';

export interface DecryptedMessage {
  _id: string;
  senderId: string;
  recipientId?: string;
  hikeId?: string;
  encryptedContent: string;
  nonce: string;
  timestamp: string;
  read: boolean;
  plaintext?: string; // populated after decryption
}

interface MessageState {
  conversations: unknown[];
  activeConversation: { userId: string; messages: DecryptedMessage[] } | null;
  isLoading: boolean;
  // Actions
  fetchConversations: () => Promise<void>;
  openConversation: (userId: string) => Promise<void>;
  addMessage: (message: DecryptedMessage) => void;
  clearActiveConversation: () => void;
}

export const useMessageStore = create<MessageState>((set, get) => ({
  conversations: [],
  activeConversation: null,
  isLoading: false,

  fetchConversations: async () => {
    set({ isLoading: true });
    try {
      const conversations = await messageApi.getConversationList();
      set({ conversations, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  openConversation: async (userId) => {
    set({ isLoading: true });
    try {
      const response = await messageApi.getConversation(userId, 1, 50);
      set({
        activeConversation: { userId, messages: response.data as DecryptedMessage[] },
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  addMessage: (message) => {
    const { activeConversation } = get();
    if (activeConversation && (
      message.senderId === activeConversation.userId ||
      message.recipientId === activeConversation.userId
    )) {
      set({
        activeConversation: {
          ...activeConversation,
          messages: [...activeConversation.messages, message],
        },
      });
    }
  },

  clearActiveConversation: () => set({ activeConversation: null }),
}));
