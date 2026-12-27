export const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;

export type PageSize = (typeof PAGE_SIZE_OPTIONS)[number];

export const DEFAULT_PAGE_SIZE: PageSize = 10;
export const MAX_PAGE_SIZE: PageSize = 50;

export type PaginationParams = {
  page?: number;
  limit?: number;
};

export type SortOrderParam = "asc" | "desc";

export type SearchSortParams = PaginationParams & {
  search?: string;
  sortBy?: string;
  sortOrder?: SortOrderParam;
};

export type ListQueryParams = SearchSortParams & {
  status?: string;
  processingStatus?: string;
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

export function buildListQuery(
  params: ListQueryParams = {}
): string {
  const searchParams = new URLSearchParams();

  if (params.page !== undefined) {
    searchParams.set("page", String(params.page));
  }

  if (params.limit !== undefined) {
    searchParams.set("limit", String(params.limit));
  }

  if (params.search !== undefined) {
    const search = params.search.trim();

    if (search.length > 0) {
      searchParams.set("search", search);
    }
  }

  if (params.status !== undefined && params.status.length > 0) {
    searchParams.set("status", params.status);
  }

  if (
    params.processingStatus !== undefined &&
    params.processingStatus.length > 0
  ) {
    searchParams.set("processingStatus", params.processingStatus);
  }

  if (params.sortBy !== undefined && params.sortBy.length > 0) {
    searchParams.set("sortBy", params.sortBy);
  }

  if (params.sortOrder !== undefined && params.sortOrder.length > 0) {
    searchParams.set("sortOrder", params.sortOrder);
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
