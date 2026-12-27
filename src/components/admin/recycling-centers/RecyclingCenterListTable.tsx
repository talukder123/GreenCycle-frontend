"use client";

import {
  CheckCircle2,
  MapPin,
  Pencil,
  PowerOff,
} from "lucide-react";
import { RecyclingCenterStatusBadge } from "@/components/admin/recycling-centers/RecyclingCenterStatusBadge";
import type { RecyclingCenter } from "@/lib/recycling-centers";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type RecyclingCenterListTableProps = {
  centers: RecyclingCenter[];
  onEdit: (center: RecyclingCenter) => void;
  onStatusChange: (center: RecyclingCenter) => void;
};

const actionButtonClasses =
  "inline-flex h-8 items-center justify-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white";

const tableHeadClass =
  "font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/55";

function RecyclingCenterRowActions({
  center,
  onEdit,
  onStatusChange,
}: {
  center: RecyclingCenter;
  onEdit: (center: RecyclingCenter) => void;
  onStatusChange: (center: RecyclingCenter) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
      <button
        type="button"
        onClick={() => onEdit(center)}
        className={`${actionButtonClasses} border-forest/25 bg-mint/20 text-deep-green hover:border-forest/50 hover:bg-mint/40`}
      >
        <Pencil className="size-3.5" aria-hidden="true" />
        Edit
      </button>

      <button
        type="button"
        onClick={() => onStatusChange(center)}
        className={
          center.isActive
            ? `${actionButtonClasses} border-amber-500/30 bg-amber-50 text-amber-800 hover:border-amber-500/50 hover:bg-amber-100`
            : `${actionButtonClasses} border-forest/25 bg-mint/20 text-deep-green hover:border-forest/50 hover:bg-mint/40`
        }
      >
        {center.isActive ? (
          <PowerOff className="size-3.5" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="size-3.5" aria-hidden="true" />
        )}
        {center.isActive ? "Deactivate" : "Activate"}
      </button>
    </div>
  );
}

export function RecyclingCenterListTable({
  centers,
  onEdit,
  onStatusChange,
}: RecyclingCenterListTableProps) {
  return (
    <>
      <div className="mt-6 hidden rounded-lg border border-deep-green/15 bg-white shadow-sm lg:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-surface/70 hover:bg-surface/70">
              <TableHead className={`${tableHeadClass} pl-4`}>
                Center Name
              </TableHead>
              <TableHead className={tableHeadClass}>
                Location
              </TableHead>
              <TableHead className={tableHeadClass}>
                Description
              </TableHead>
              <TableHead className={tableHeadClass}>
                Status
              </TableHead>
              <TableHead
                className={`${tableHeadClass} pr-4 text-right`}
              >
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {centers.map((center) => (
              <TableRow key={center._id}>
                <TableCell className="max-w-[200px] pl-4 whitespace-normal!">
                  <span className="break-words font-heading text-sm font-semibold text-midnight">
                    {center.name}
                  </span>
                </TableCell>
                <TableCell className="max-w-[200px] whitespace-normal!">
                  <span className="inline-flex items-start gap-1.5 font-sans text-sm text-ink/70">
                    <MapPin
                      className="mt-0.5 size-3.5 shrink-0 text-forest"
                      aria-hidden="true"
                    />
                    <span>{center.location}</span>
                  </span>
                </TableCell>
                <TableCell className="max-w-md min-w-56 whitespace-normal!">
                  <p className="line-clamp-2 text-sm leading-6 text-ink/65">
                    {center.description}
                  </p>
                </TableCell>
                <TableCell>
                  <RecyclingCenterStatusBadge isActive={center.isActive} />
                </TableCell>
                <TableCell className="pr-4 text-right">
                  <RecyclingCenterRowActions
                    center={center}
                    onEdit={onEdit}
                    onStatusChange={onStatusChange}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="mt-6 space-y-3 lg:hidden">
        {centers.map((center) => (
          <li
            key={center._id}
            className="rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="break-words font-heading text-base font-bold text-midnight">
                  {center.name}
                </h2>
                <p className="mt-1 inline-flex items-start gap-1.5 font-sans text-sm text-ink/65">
                  <MapPin
                    className="mt-0.5 size-3.5 shrink-0 text-forest"
                    aria-hidden="true"
                  />
                  <span>{center.location}</span>
                </p>
              </div>
              <RecyclingCenterStatusBadge isActive={center.isActive} />
            </div>

            <p className="mt-3 text-sm leading-6 text-ink/65">
              {center.description}
            </p>

            <div className="mt-4 border-t border-border pt-3">
              <RecyclingCenterRowActions
                center={center}
                onEdit={onEdit}
                onStatusChange={onStatusChange}
              />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
