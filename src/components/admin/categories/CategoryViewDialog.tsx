"use client";

import Link from "next/link";
import { CategoryImage } from "@/components/admin/categories/CategoryImage";
import { CategoryStatusBadge } from "@/components/admin/categories/CategoryStatusBadge";
import {
  formatCategoryDate,
  formatPricePerKg,
  type Category,
} from "@/lib/categories";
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

type CategoryViewDialogProps = {
  category: Category | null;
  onOpenChange: (open: boolean) => void;
};

export function CategoryViewDialog({
  category,
  onOpenChange,
}: CategoryViewDialogProps) {
  return (
    <Dialog open={Boolean(category)} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-lg! sm:max-w-lg!">
        {category ? (
          <>
            <DialogHeader>
              <DialogTitle className="font-heading text-lg font-bold text-midnight">
                Category details
              </DialogTitle>
              <DialogDescription>
                Review this category before editing or removing it.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="h-48 w-full overflow-hidden rounded-md border border-border bg-surface">
                <CategoryImage
                  src={category.image}
                  alt={`${category.name} category`}
                />
              </div>

              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-heading text-lg font-bold text-midnight">
                    {category.name}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-ink/70">
                    {category.description}
                  </p>
                </div>
                <CategoryStatusBadge isActive={category.isActive} />
              </div>

              <dl className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-md border border-border bg-surface/70 p-3">
                  <dt className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Price per kg
                  </dt>
                  <dd className="mt-1 font-heading text-sm font-semibold text-ink">
                    {formatPricePerKg(category.pricePerKg)}
                  </dd>
                </div>
                <div className="rounded-md border border-border bg-surface/70 p-3">
                  <dt className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Last updated
                  </dt>
                  <dd className="mt-1 font-heading text-sm font-semibold text-ink">
                    {formatCategoryDate(category.updatedAt)}
                  </dd>
                </div>
              </dl>
            </div>

            <DialogFooter>
              <DialogClose render={<Button variant="outline" className="rounded-md" />}>
                Close
              </DialogClose>
              <Link
                href={`/admin/categories/${category._id}`}
                className="inline-flex h-8 items-center justify-center rounded-md bg-forest px-2.5 font-heading text-sm font-semibold text-white transition-colors hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
              >
                Edit Category
              </Link>
            </DialogFooter>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
