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
import type {
  OperatorProfile,
  OperatorStatusFilter,
} from "@/lib/operators";

export function AdminOperatorsView() {
  const {
    page,
    limit,
    result,
    isLoading,
    error,
    setPage,
    setLimit,
    resetPage,
    reload,
  } = useAdminOperators();
  const operators = useMemo(
    () => result?.items ?? [],
    [result]
  );
  const totalItems = result?.totalItems ?? 0;
  const [searchInput, setSearchInput] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<OperatorStatusFilter>("all");
  const [selectedOperatorId, setSelectedOperatorId] =
    useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const normalizedSearch = searchInput.trim().toLowerCase();

  const filteredOperators = useMemo(() => {
    return operators.filter((operator) => {
      if (statusFilter === "active" && operator.isBlocked) {
        return false;
      }

      if (statusFilter === "inactive" && !operator.isBlocked) {
        return false;
      }

      if (!normalizedSearch) {
        return true;
      }

      return (
        operator.name.toLowerCase().includes(normalizedSearch) ||
        operator.email.toLowerCase().includes(normalizedSearch) ||
        operator.phone.toLowerCase().includes(normalizedSearch)
      );
    });
  }, [operators, statusFilter, normalizedSearch]);

  const hasActiveFilters =
    normalizedSearch.length > 0 || statusFilter !== "all";

  function handleSearchChange(value: string) {
    setSearchInput(value);
    resetPage();
  }

  function handleStatusFilterChange(value: OperatorStatusFilter) {
    setStatusFilter(value);
    resetPage();
  }

  function clearFilters() {
    setSearchInput("");
    setStatusFilter("all");
    resetPage();
  }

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
        onChanged={reload}
      />
    );
  }

  return (
    <>
      <div className="mt-6 space-y-6">
        <AdminOperatorFilters
          searchInput={searchInput}
          onSearchChange={handleSearchChange}
          statusFilter={statusFilter}
          onStatusFilterChange={handleStatusFilterChange}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={clearFilters}
          isLoading={isLoading}
          totalCount={totalItems}
          filteredCount={filteredOperators.length}
        />

        <AdminOperatorListCard
          isLoading={isLoading}
          error={error}
          operators={filteredOperators}
          totalItems={totalItems}
          page={result?.page ?? page}
          limit={result?.limit ?? limit}
          totalPages={result?.totalPages ?? 0}
          hasActiveFilters={hasActiveFilters}
          onRetry={reload}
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
              reload();
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
