import type { Response } from 'express';

export interface ApiResponseShape<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  pagination?: Pagination;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  message = 'Success',
  statusCode = 200,
  pagination?: Pagination,
): void {
  const body: ApiResponseShape<T> = { success: true, message, data };
  if (pagination) body.pagination = pagination;
  res.status(statusCode).json(body);
}

export function sendCreated<T>(res: Response, data: T, message = 'Created'): void {
  sendSuccess(res, data, message, 201);
}
