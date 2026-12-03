export type Pagination = {
  page: number;
  limit: number;
  offset: number;
};

export type PaginatedResult<T> = {
  items: T[];
  page: number;
  limit: number;
  hasMore: boolean;
};

/** Reads safe pagination values from a request URL. */
export function getPagination(request: Request, defaultLimit = 20): Pagination {
  const searchParams = new URL(request.url).searchParams;
  const page = Math.max(Number(searchParams.get('page')) || 1, 1);
  const limit = Math.min(Math.max(Number(searchParams.get('limit')) || defaultLimit, 1), 50);

  return { page, limit, offset: (page - 1) * limit };
}

/** Creates a paginated response payload from an in-memory collection. */
export function paginate<T>(items: T[], pagination: Pagination): PaginatedResult<T> {
  const pageItems = items.slice(pagination.offset, pagination.offset + pagination.limit);

  return {
    items: pageItems,
    page: pagination.page,
    limit: pagination.limit,
    hasMore: pagination.offset + pageItems.length < items.length,
  };
}
