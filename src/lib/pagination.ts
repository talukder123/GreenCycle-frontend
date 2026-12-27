export const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;

export type PageSize = (typeof PAGE_SIZE_OPTIONS)[number];

export const DEFAULT_PAGE_SIZE: PageSize = 10;
export const MAX_PAGE_SIZE: PageSize = 50;

export type PaginationParams = {
  page?: number;
  limit?: number;
};

export type PaginatedResult<T> = {
  items: T[];
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
};

export function isPageSize(value: unknown): value is PageSize {
  return (
    typeof value === "number" &&
    (PAGE_SIZE_OPTIONS as readonly number[]).includes(value)
  );
}

export function normalizePageSize(value: unknown): PageSize {
  return isPageSize(value) ? value : DEFAULT_PAGE_SIZE;
}

export function buildPaginationQuery(
  params: PaginationParams = {}
): string {
  const searchParams = new URLSearchParams();

  if (params.page !== undefined) {
    searchParams.set("page", String(params.page));
  }

  if (params.limit !== undefined) {
    searchParams.set("limit", String(params.limit));
  }

  const query = searchParams.toString();

  return query.length > 0 ? `?${query}` : "";
}

export function getCorrectedPage(
  page: number,
  result: Pick<PaginatedResult<unknown>, "totalPages">
): number | null {
  if (result.totalPages <= 0) {
    return page > 1 ? 1 : null;
  }

  if (page > result.totalPages) {
    return result.totalPages;
  }

  if (page < 1) {
    return 1;
  }

  return null;
}
