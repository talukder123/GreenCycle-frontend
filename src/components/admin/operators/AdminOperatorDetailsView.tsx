"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  Pencil,
  Power,
  Recycle,
  RefreshCw,
  Scale,
  Trash2,
  UsersRound,
  Wallet,
} from "lucide-react";
import { DeleteOperatorDialog } from "@/components/admin/operators/DeleteOperatorDialog";
import { EditOperatorDialog } from "@/components/admin/operators/EditOperatorDialog";
import { OperatorStatusDialog } from "@/components/admin/operators/OperatorStatusDialog";
import { OperatorStatusBadge } from "@/components/admin/operators/OperatorStatusBadge";
import { PaymentStatusBadge } from "@/components/requests/PaymentStatusBadge";
import { RequestStatusBadge } from "@/components/requests/RequestStatusBadge";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminOperatorDetails } from "@/hooks/use-admin-operator-details";
import {
  formatCount,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatWeightKg,
} from "@/lib/requests";

const labelClasses =
  "font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/45";

const backButtonClasses =
  "inline-flex items-center gap-1.5 font-sans text-sm font-semibold text-forest underline-offset-4 hover:text-deep-green hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-surface";

const requestLinkClasses =
  "inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-forest/25 bg-white px-2.5 font-heading text-xs font-semibold text-deep-green transition-colors duration-200 hover:border-forest/50 hover:bg-mint/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none";

function OperatorDetailsSkeleton() {
  return (
    <div aria-busy="true" className="space-y-6">
      <span className="sr-only">Loading operator details...</span>

      <div
        aria-hidden="true"
        className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="space-y-3">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64 max-w-full" />
          <Skeleton className="h-4 w-40" />
          <div className="flex gap-2 pt-1">
            <Skeleton className="h-9 w-24 rounded-md" />
            <Skeleton className="h-9 w-28 rounded-md" />
            <Skeleton className="h-9 w-20 rounded-md" />
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
      >
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm"
          >
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-3 h-6 w-20" />
          </div>
        ))}
      </div>

      <div
        aria-hidden="true"
        className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
      >
        <Skeleton className="h-6 w-56" />
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 2 }).map((_, index) => (
            <li
              key={index}
              className="rounded-md border border-border bg-slate-50/40 p-4"
            >
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-40" />
              </div>
              <Skeleton className="mt-4 h-3 w-full" />
              <Skeleton className="mt-3 h-8 w-28 rounded-md" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function AdminOperatorDetailsView({
  operatorId,
  onBack,
  onChanged,
}: {
  operatorId: string;
  onBack: () => void;
  onChanged: () => void;
}) {
  const {
    operator,
    setOperator,
    stats,
    requests,
    isLoading,
    error,
    notFound,
    retry,
  } = useAdminOperatorDetails(operatorId);

  const [editOpen, setEditOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  function handleUpdated(updated: typeof operator) {
    if (!updated) {
      return;
    }

    setOperator(updated);
    onChanged();
  }

  const backButton = (
    <button
      type="button"
      onClick={onBack}
      className={backButtonClasses}
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      Back to Operators
    </button>
  );

  if (isLoading) {
    return (
      <div className="mt-6 space-y-6">
        {backButton}
        <OperatorDetailsSkeleton />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="mt-6 space-y-6">
        {backButton}
        <div className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6">
          <Empty className="rounded-lg! border border-dashed border-deep-green/25 bg-slate-50/60 py-10">
            <EmptyMedia
              variant="icon"
              className="rounded-md! bg-mint/30 text-forest"
            >
              <UsersRound aria-hidden="true" />
            </EmptyMedia>
            <EmptyHeader>
              <EmptyTitle className="font-heading text-base font-bold text-midnight">
                Operator not found
              </EmptyTitle>
            </EmptyHeader>
            <EmptyContent>
              <Button
                type="button"
                variant="outline"
                onClick={onBack}
                className="rounded-md border-forest/30 bg-white text-deep-green hover:bg-mint/40"
              >
                <ArrowLeft
                  className="size-4"
                  aria-hidden="true"
                />
                Back to Operators
              </Button>
            </EmptyContent>
          </Empty>
        </div>
      </div>
    );
  }

  if (error || !operator) {
    return (
      <div className="mt-6 space-y-6">
        {backButton}
        <div className="rounded-lg border border-destructive/20 bg-white p-5 shadow-sm">
          <Alert
            variant="destructive"
            className="rounded-md border-destructive/20 bg-destructive/5"
          >
            <CircleAlert />
            <AlertTitle className="font-heading font-semibold">
              Could not load operator
            </AlertTitle>
            <AlertDescription>
              {error ?? "Please try again."}
            </AlertDescription>
          </Alert>

          <Button
            type="button"
            variant="outline"
            onClick={retry}
            className="mt-4 rounded-md border-forest/30 bg-white text-deep-green hover:bg-mint/40"
          >
            <RefreshCw
              className="size-4"
              aria-hidden="true"
            />
            Try again
          </Button>
        </div>
      </div>
    );
  }

  const assignedCount =
    stats?.totalAssignedRequests ??
    operator.stats?.totalAssignedRequests ??
    operator.assignedRequestCount ??
    0;
  const completedCount =
    stats?.completedRequests ??
    operator.stats?.completedRequests ??
    0;
  const paidCount =
    stats?.paidRequests ??
    operator.stats?.paidRequests ??
    0;
  const collectedWeight =
    stats?.totalCollectedWeightKg ??
    operator.stats?.totalCollectedWeightKg ??
    0;
  const recycledWeight =
    stats?.totalRecycledWeightKg ??
    operator.stats?.totalRecycledWeightKg ??
    0;
  const hasRecords = assignedCount > 0;

  const statCards = [
    {
      label: "Assigned Requests",
      value: formatCount(assignedCount),
      icon: UsersRound,
    },
    {
      label: "Completed",
      value: formatCount(completedCount),
      icon: CheckCircle2,
    },
    {
      label: "Paid",
      value: formatCount(paidCount),
      icon: Wallet,
    },
    {
      label: "Collected",
      value: formatWeightKg(collectedWeight),
      icon: Scale,
    },
    {
      label: "Recycled",
      value: formatWeightKg(recycledWeight),
      icon: Recycle,
    },
  ];

  const assignedRequests = requests ?? [];

  return (
    <div className="mt-6 space-y-6">
      {backButton}

      <section
        aria-labelledby="admin-operator-summary-heading"
        className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h2
              id="admin-operator-summary-heading"
              className="break-words font-heading text-xl font-bold tracking-tight text-midnight sm:text-2xl"
            >
              {operator.name?.trim() || "Unnamed operator"}
            </h2>

            <div className="mt-2 flex flex-wrap items-center gap-3">
              <OperatorStatusBadge
                active={!operator.isBlocked}
              />
              <p className="break-all font-sans text-sm text-ink/65">
                {operator.email}
              </p>
              <p className="font-sans text-sm text-ink/65">
                {operator.phone?.trim() || "—"}
              </p>
            </div>

            <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
              <div>
                <dt className={labelClasses}>Created</dt>
                <dd className="mt-0.5 font-sans text-xs text-ink/70">
                  {formatDateTime(operator.createdAt)}
                </dd>
              </div>
              <div>
                <dt className={labelClasses}>Updated</dt>
                <dd className="mt-0.5 font-sans text-xs text-ink/70">
                  {formatDateTime(operator.updatedAt)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-2 lg:items-end">
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditOpen(true)}
                className="h-9 rounded-md border-forest/25 bg-white px-3 font-heading text-xs font-semibold text-deep-green hover:border-forest/50 hover:bg-mint/30"
              >
                <Pencil
                  className="size-4"
                  aria-hidden="true"
                />
                Edit
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setStatusOpen(true)}
                className="h-9 rounded-md border-forest/25 bg-white px-3 font-heading text-xs font-semibold text-deep-green hover:border-forest/50 hover:bg-mint/30"
              >
                <Power
                  className="size-4"
                  aria-hidden="true"
                />
                {operator.isBlocked ? "Activate" : "Deactivate"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteOpen(true)}
                disabled={hasRecords}
                aria-disabled={hasRecords}
                className="h-9 rounded-md border-destructive/30 bg-white px-3 font-heading text-xs font-semibold text-destructive hover:border-destructive/50 hover:bg-destructive/10 disabled:opacity-50"
              >
                <Trash2
                  className="size-4"
                  aria-hidden="true"
                />
                Delete
              </Button>
            </div>
            {hasRecords ? (
              <p className="font-sans text-xs text-ink/55">
                Has collection records. Deactivate instead.
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <li
              key={card.label}
              className="rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <p className={labelClasses}>{card.label}</p>
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-md bg-mint/30 text-forest"
                >
                  <Icon className="size-4" />
                </span>
              </div>
              <p className="mt-3 font-heading text-xl font-bold leading-tight tracking-tight text-midnight tabular-nums">
                {card.value}
              </p>
            </li>
          );
        })}
      </ul>

      <section
        aria-labelledby="admin-operator-requests-heading"
        className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="admin-operator-requests-heading"
            className="font-heading text-lg font-bold tracking-tight text-midnight"
          >
            Assigned Collection Requests
          </h2>
          <span className="inline-flex h-6 items-center rounded-md border border-forest/20 bg-mint/25 px-2 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-deep-green">
            {formatCount(assignedRequests.length)}
          </span>
        </div>

        {assignedRequests.length === 0 ? (
          <p className="mt-4 rounded-md border border-dashed border-deep-green/20 bg-slate-50 px-4 py-6 text-center font-sans text-sm leading-6 text-ink/60">
            No assigned requests.
          </p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {assignedRequests.map((request) => {
              const requestDate =
                request.scheduledDate ?? request.preferredDate;
              const finalFee = request.finalFee;

              return (
                <li
                  key={request.id}
                  className="rounded-md border border-border bg-slate-50/40 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p
                        title={request.requestNumber}
                        className="break-all font-heading text-sm font-semibold text-midnight"
                      >
                        {request.requestNumber || "—"}
                      </p>
                      <p className="mt-1 break-words font-sans text-xs text-ink/60">
                        {request.customerName?.trim() ||
                          "Customer unavailable"}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <RequestStatusBadge status={request.status} />
                      <PaymentStatusBadge
                        status={request.paymentStatus}
                      />
                    </div>
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-3">
                    <div>
                      <dt className={labelClasses}>Pickup Date</dt>
                      <dd className="mt-0.5 font-sans text-xs text-ink/75">
                        {formatDate(requestDate)}
                      </dd>
                    </div>
                    <div>
                      <dt className={labelClasses}>Final Fee</dt>
                      <dd className="mt-0.5 font-heading text-xs font-semibold text-midnight tabular-nums">
                        {typeof finalFee === "number" &&
                        Number.isFinite(finalFee)
                          ? formatCurrency(finalFee)
                          : "—"}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-3 flex justify-end border-t border-border pt-3">
                    <Link
                      href={`/admin/requests/${encodeURIComponent(
                        request.id
                      )}`}
                      className={requestLinkClasses}
                    >
                      View Request
                      <ArrowRight
                        className="size-3.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {editOpen ? (
        <EditOperatorDialog
          operator={operator}
          onOpenChange={setEditOpen}
          onUpdated={handleUpdated}
        />
      ) : null}

      {statusOpen ? (
        <OperatorStatusDialog
          operator={operator}
          onOpenChange={setStatusOpen}
          onUpdated={handleUpdated}
        />
      ) : null}

      {deleteOpen ? (
        <DeleteOperatorDialog
          operator={operator}
          onOpenChange={setDeleteOpen}
          onDeleted={() => {
            onChanged();
            onBack();
          }}
        />
      ) : null}
    </div>
  );
}
