"use client";

import { useMemo, useState } from "react";
import { AdminOperatorDetailsView } from "@/components/admin/operators/AdminOperatorDetailsView";
import { AdminOperatorFilters } from "@/components/admin/operators/AdminOperatorFilters";
import { AdminOperatorListCard } from "@/components/admin/operators/AdminOperatorListCard";
import { CreateOperatorForm } from "@/components/admin/CreateOperatorForm";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAdminOperators } from "@/hooks/use-admin-operators";
import type { OperatorProfile } from "@/lib/operators";

export function AdminOperatorsView() {
  const {
    query,
    searchInput,
    setSearchInput,
    setStatus,
    setSort,
    setPage,
    setLimit,
    clearFilters,
    retry,
    result,
    isLoading,
    error,
  } = useAdminOperators();
  const operators = useMemo(
    () => result?.items ?? [],
    [result]
  );
  const totalItems = result?.totalItems ?? 0;
  const [selectedOperatorId, setSelectedOperatorId] =
    useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const hasAppliedFilters =
    query.search.length > 0 || query.status !== "all";
  const hasActiveFilters =
    hasAppliedFilters || searchInput.trim().length > 0;

  function handleOpen(operator: OperatorProfile) {
    setSelectedOperatorId(operator.id);
  }

  function handleBack() {
    setSelectedOperatorId(null);
  }

  if (selectedOperatorId) {
    return (
      <AdminOperatorDetailsView
        key={selectedOperatorId}
        operatorId={selectedOperatorId}
        onBack={handleBack}
        onChanged={retry}
      />
    );
  }

  return (
    <>
      <div className="mt-6 space-y-6">
        <AdminOperatorFilters
          searchInput={searchInput}
          onSearchChange={setSearchInput}
          statusFilter={query.status}
          onStatusFilterChange={setStatus}
          sort={query.sort}
          onSortChange={setSort}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={clearFilters}
          isLoading={isLoading}
          totalCount={totalItems}
        />

        <AdminOperatorListCard
          isLoading={isLoading}
          error={error}
          operators={operators}
          totalItems={totalItems}
          page={result?.page ?? query.page}
          limit={result?.limit ?? query.limit}
          totalPages={result?.totalPages ?? 0}
          hasActiveFilters={hasAppliedFilters}
          onRetry={retry}
          onClearFilters={clearFilters}
          onOpen={handleOpen}
          onCreate={() => setCreateOpen(true)}
          onPageChange={setPage}
          onPageSizeChange={setLimit}
        />
      </div>

      <Dialog
        open={createOpen}
        onOpenChange={(open) => setCreateOpen(open)}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-lg! sm:max-w-lg!">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg font-bold text-midnight">
              Create Operator
            </DialogTitle>
            <DialogDescription>
              Create a new operator account.
            </DialogDescription>
          </DialogHeader>
          <CreateOperatorForm
            onCreated={() => {
              setCreateOpen(false);
              retry();
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
