export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

export function parsePagination(
  pageStr?: string,
  limitStr?: string,
  maxLimit = 50,
): PaginationParams {
  const page = Math.max(1, parseInt(pageStr ?? '1', 10) || 1);
  const limit = Math.min(maxLimit, Math.max(1, parseInt(limitStr ?? '20', 10) || 20));
  return { page, limit, skip: (page - 1) * limit };
}
