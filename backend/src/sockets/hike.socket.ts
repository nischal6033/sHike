import type { Server, Socket } from 'socket.io';

/**
 * Hike real-time events.
 * These are typically emitted by the server (from hike/participant service operations)
 * rather than by clients directly. The socket handlers here are entry points for
 * server-side fan-out.
 */
export function registerHikeSocket(_io: Server, _socket: Socket): void {
  // Client-side hike room joining is handled in message.socket.ts (hike:join_room)
  // Server-side event emission helpers are exported below for use in services.
}

/**
 * Emit hike participant status changes to all hike room members.
 * Called from participant.service.ts after approve/decline.
 */
export function emitParticipantUpdate(
  io: Server,
  hikeId: string,
  event: 'hike:participant-joined' | 'hike:participant-approved' | 'hike:participant-declined',
  data: { userId: string; hikeId: string },
): void {
  io.to(`hike:${hikeId}`).emit(event, data);
}

export function emitHikeCancelled(io: Server, hikeId: string): void {
  io.to(`hike:${hikeId}`).emit('hike:cancelled', { hikeId });
}
