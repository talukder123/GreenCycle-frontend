"use client";

import { Pagination } from "@/components/Pagination";

export function RequestPagination({
  page,
  totalPages,
  totalItems,
  limit,
  onPageChange,
  itemLabel = "requests",
  className,
}: {
  page: number;
  totalPages: number;
  totalItems: number;
  limit: number;
  onPageChange: (page: number) => void;
  itemLabel?: string;
  className?: string;
}) {
  return (
    <Pagination
      page={page}
      totalPages={totalPages}
      totalItems={totalItems}
      limit={limit}
      onPageChange={onPageChange}
      itemLabel={itemLabel}
      className={className}
    />
  );
}
