"use client";

import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  MapPin,
  Pencil,
  PowerOff,
  Trash2,
} from "lucide-react";
import { AreaStatusBadge } from "@/components/admin/areas/AreaStatusBadge";
import type { Area } from "@/lib/areas";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type AreaListTableProps = {
  areas: Area[];
  onView: (area: Area) => void;
  onStatusChange: (area: Area) => void;
  onDelete: (area: Area) => void;
};

const actionButtonClasses =
  "inline-flex h-8 items-center justify-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white";

const tableHeadClass =
  "font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/55";

function AreaRowActions({
  area,
  onView,
  onStatusChange,
  onDelete,
}: {
  area: Area;
  onView: (area: Area) => void;
  onStatusChange: (area: Area) => void;
  onDelete: (area: Area) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
      <button
        type="button"
        onClick={() => onView(area)}
        className={`${actionButtonClasses} border-deep-green/15 bg-white text-ink hover:border-forest/40 hover:bg-mint/30 hover:text-deep-green`}
      >
        <Eye className="size-3.5" aria-hidden="true" />
        View
      </button>

      <Link
        href={`/admin/areas/${encodeURIComponent(area._id)}`}
        className={`${actionButtonClasses} border-forest/25 bg-mint/20 text-deep-green hover:border-forest/50 hover:bg-mint/40`}
      >
        <Pencil className="size-3.5" aria-hidden="true" />
        Edit
      </Link>

      <button
        type="button"
        onClick={() => onStatusChange(area)}
        className={
          area.isActive
            ? `${actionButtonClasses} border-amber-500/30 bg-amber-50 text-amber-800 hover:border-amber-500/50 hover:bg-amber-100`
            : `${actionButtonClasses} border-forest/25 bg-mint/20 text-deep-green hover:border-forest/50 hover:bg-mint/40`
        }
      >
        {area.isActive ? (
          <PowerOff className="size-3.5" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="size-3.5" aria-hidden="true" />
        )}
        {area.isActive ? "Deactivate" : "Activate"}
      </button>

      <button
        type="button"
        onClick={() => onDelete(area)}
        className={`${actionButtonClasses} border-destructive/20 bg-white text-destructive hover:border-destructive/40 hover:bg-destructive/10`}
      >
        <Trash2 className="size-3.5" aria-hidden="true" />
        Delete
      </button>
    </div>
  );
}

export function AreaListTable({
  areas,
  onView,
  onStatusChange,
  onDelete,
}: AreaListTableProps) {
  return (
    <>
      <div className="mt-6 hidden rounded-lg border border-deep-green/15 bg-white shadow-sm lg:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-surface/70 hover:bg-surface/70">
              <TableHead className={`${tableHeadClass} pl-4`}>
                Area Name
              </TableHead>
              <TableHead className={tableHeadClass}>
                City / District
              </TableHead>
              <TableHead className={tableHeadClass}>
                Short Description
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
            {areas.map((area) => (
              <TableRow key={area._id}>
                <TableCell className="max-w-[180px] pl-4 whitespace-normal!">
                  <span className="break-words font-heading text-sm font-semibold text-midnight">
                    {area.name}
                  </span>
                </TableCell>
                <TableCell className="max-w-[180px] whitespace-normal!">
                  <span className="inline-flex items-start gap-1.5 font-sans text-sm text-ink/70">
                    <MapPin
                      className="mt-0.5 size-3.5 shrink-0 text-forest"
                      aria-hidden="true"
                    />
                    <span>{area.city}</span>
                  </span>
                </TableCell>
                <TableCell className="max-w-md min-w-56 whitespace-normal!">
                  <p className="line-clamp-2 text-sm leading-6 text-ink/65">
                    {area.description}
                  </p>
                </TableCell>
                <TableCell>
                  <AreaStatusBadge isActive={area.isActive} />
                </TableCell>
                <TableCell className="pr-4 text-right">
                  <AreaRowActions
                    area={area}
                    onView={onView}
                    onStatusChange={onStatusChange}
                    onDelete={onDelete}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="mt-6 space-y-3 lg:hidden">
        {areas.map((area) => (
          <li
            key={area._id}
            className="rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="break-words font-heading text-base font-bold text-midnight">
                  {area.name}
                </h2>
                <p className="mt-1 inline-flex items-center gap-1.5 font-sans text-sm text-ink/65">
                  <MapPin
                    className="size-3.5 shrink-0 text-forest"
                    aria-hidden="true"
                  />
                  <span>{area.city}</span>
                </p>
              </div>
              <AreaStatusBadge isActive={area.isActive} />
            </div>

            <p className="mt-3 text-sm leading-6 text-ink/65">
              {area.description}
            </p>

            <div className="mt-4 border-t border-border pt-3">
              <AreaRowActions
                area={area}
                onView={onView}
                onStatusChange={onStatusChange}
                onDelete={onDelete}
              />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
