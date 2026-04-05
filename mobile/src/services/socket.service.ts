import { io, Socket } from 'socket.io-client';
import { SOCKET_URL } from '../constants/config';

let socket: Socket | null = null;

export const socketService = {
  connect(accessToken: string): Socket {
    if (socket?.connected) return socket;

    socket = io(SOCKET_URL, {
      auth: { token: accessToken },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 30000,
    });

    return socket;
  },

  disconnect(): void {
    socket?.disconnect();
    socket = null;
  },

  getSocket(): Socket | null {
    return socket;
  },

  isConnected(): boolean {
    return socket?.connected ?? false;
  },

  emit<T>(event: string, data?: T): void {
    socket?.emit(event, data);
  },

  on<T>(event: string, handler: (data: T) => void): void {
    socket?.on(event, handler);
  },

  off(event: string): void {
    socket?.off(event);
  },
};
