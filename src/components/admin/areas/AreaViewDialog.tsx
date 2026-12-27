"use client";

import Link from "next/link";
import { MapPin } from "lucide-react";
import { AreaStatusBadge } from "@/components/admin/areas/AreaStatusBadge";
import { formatAreaDate, type Area } from "@/lib/areas";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type AreaViewDialogProps = {
  area: Area | null;
  onOpenChange: (open: boolean) => void;
};

const detailLabelClasses =
  "font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground";

export function AreaViewDialog({
  area,
  onOpenChange,
}: AreaViewDialogProps) {
  return (
    <Dialog open={Boolean(area)} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-lg! sm:max-w-lg!">
        {area ? (
          <>
            <DialogHeader>
              <DialogTitle className="font-heading text-lg font-bold text-midnight">
                Service area details
              </DialogTitle>
              <DialogDescription>
                Review this service area before editing or changing
                its availability.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="rounded-md border border-deep-green/15 bg-surface/70 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="break-words font-heading text-lg font-bold text-midnight">
                      {area.name}
                    </h3>
                    <p className="mt-1 inline-flex items-center gap-1.5 font-sans text-sm text-ink/65">
                      <MapPin
                        className="size-4 shrink-0 text-forest"
                        aria-hidden="true"
                      />
                      {area.city}
                    </p>
                  </div>
                  <AreaStatusBadge isActive={area.isActive} />
                </div>

                <div className="mt-4 border-t border-border pt-3">
                  <p className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/45">
                    Short Description
                  </p>
                  <p className="mt-1 whitespace-pre-line text-sm leading-6 text-ink/75">
                    {area.description}
                  </p>
                </div>
              </div>

              <dl className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-md border border-border bg-surface/70 p-3">
                  <dt className={detailLabelClasses}>
                    City / District
                  </dt>
                  <dd className="mt-1 font-heading text-sm font-semibold text-ink">
                    {area.city}
                  </dd>
                </div>
                <div className="rounded-md border border-border bg-surface/70 p-3">
                  <dt className={detailLabelClasses}>
                    Last Updated
                  </dt>
                  <dd className="mt-1 font-heading text-sm font-semibold text-ink">
                    {formatAreaDate(area.updatedAt)}
                  </dd>
                </div>
                <div className="rounded-md border border-border bg-surface/70 p-3">
                  <dt className={detailLabelClasses}>Created</dt>
                  <dd className="mt-1 font-heading text-sm font-semibold text-ink">
                    {formatAreaDate(area.createdAt)}
                  </dd>
                </div>
                <div className="rounded-md border border-border bg-surface/70 p-3">
                  <dt className={detailLabelClasses}>Status</dt>
                  <dd className="mt-1.5">
                    <AreaStatusBadge isActive={area.isActive} />
                  </dd>
                </div>
              </dl>
            </div>

            <DialogFooter>
              <DialogClose
                render={
                  <Button
                    variant="outline"
                    className="rounded-md"
                  />
                }
              >
                Close
              </DialogClose>
              <Link
                href={`/admin/areas/${encodeURIComponent(area._id)}`}
                className="inline-flex h-8 items-center justify-center rounded-md bg-forest px-2.5 font-heading text-sm font-semibold text-white transition-colors hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
              >
                Edit Service Area
              </Link>
            </DialogFooter>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
