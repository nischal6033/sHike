import type { Request, Response } from 'express';
import { hikeService } from '../services/hike.service';
import { participantService } from '../services/participant.service';
import { sendSuccess, sendCreated } from '../utils/apiResponse';
import { ApiError } from '../utils/apiError';
import { parsePagination } from '../utils/pagination';

export const hikeController = {
  async createHike(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    const hike = await hikeService.createHike(req.user.userId, req.body as Parameters<typeof hikeService.createHike>[1]);
    sendCreated(res, hike, 'Hike created successfully.');
  },

  async discoverHikes(req: Request, res: Response): Promise<void> {
    const q = req.query as Record<string, string>;
    const pagination = parsePagination(q.page, q.limit);
    const filters = {
      latitude: q.lat ? parseFloat(q.lat) : undefined,
      longitude: q.lng ? parseFloat(q.lng) : undefined,
      radiusKm: q.radius ? parseFloat(q.radius) : undefined,
      difficulty: q.difficulty,
      dateFrom: q.dateFrom ? new Date(q.dateFrom) : undefined,
      dateTo: q.dateTo ? new Date(q.dateTo) : undefined,
      status: q.status,
    };
    const { hikes, total } = await hikeService.discoverHikes(filters, pagination);
    sendSuccess(res, hikes, 'Hikes retrieved.', 200, {
      page: pagination.page,
      limit: pagination.limit,
      total,
      totalPages: Math.ceil(total / pagination.limit),
    });
  },

  async getHike(req: Request, res: Response): Promise<void> {
    const hike = await hikeService.getHikeById(req.params.id);
    sendSuccess(res, hike);
  },

  async updateHike(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    const hike = await hikeService.updateHike(req.params.id, req.user.userId, req.body as Parameters<typeof hikeService.updateHike>[2]);
    sendSuccess(res, hike, 'Hike updated.');
  },

  async cancelHike(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    await hikeService.cancelHike(req.params.id, req.user.userId);
    sendSuccess(res, null, 'Hike cancelled.');
  },

  async uploadHikePhoto(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    if (!req.file) throw ApiError.badRequest('No photo provided.');
    const url = await hikeService.uploadHikePhoto(req.params.id, req.user.userId, req.file.buffer, req.file.mimetype);
    sendSuccess(res, { photoUrl: url });
  },

  // ─── Participant actions ──────────────────────────────────────────────────

  async joinHike(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    const participant = await participantService.joinHike(req.params.id, req.user.userId);
    sendCreated(res, participant, 'Join request sent. Waiting for organizer approval.');
  },

  async leaveHike(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    await participantService.leaveHike(req.params.id, req.user.userId);
    sendSuccess(res, null, 'You have left the hike.');
  },

  async getParticipants(req: Request, res: Response): Promise<void> {
    const participants = await participantService.getParticipants(req.params.id);
    sendSuccess(res, participants);
  },

  async approveParticipant(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    const participant = await participantService.approveParticipant(
      req.params.id,
      req.user.userId,
      req.params.userId,
    );
    sendSuccess(res, participant, 'Participant approved.');
  },

  async declineParticipant(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    const participant = await participantService.declineParticipant(
      req.params.id,
      req.user.userId,
      req.params.userId,
    );
    sendSuccess(res, participant, 'Participant declined.');
  },
};
