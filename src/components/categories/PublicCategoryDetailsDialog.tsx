"use client";

import { Truck } from "lucide-react";
import { CategoryImage } from "@/components/admin/categories/CategoryImage";
import {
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

type PublicCategoryDetailsDialogProps = {
  category: Category | null;
  onOpenChange: (open: boolean) => void;
  onRequestPickup: () => void;
};

function getAcceptedWasteExamples(category: Category): string[] {
  if (!Array.isArray(category.acceptedWaste)) {
    return [];
  }

  return category.acceptedWaste.filter(
    (item): item is string =>
      typeof item === "string" && item.trim().length > 0
  );
}

export function PublicCategoryDetailsDialog({
  category,
  onOpenChange,
  onRequestPickup,
}: PublicCategoryDetailsDialogProps) {
  const acceptedWaste = category ? getAcceptedWasteExamples(category) : [];
  const hasPrice =
    category !== null &&
    typeof category.pricePerKg === "number" &&
    Number.isFinite(category.pricePerKg);
  const name = category?.name?.trim() || "Waste category";
  const description =
    category?.description?.trim() ||
    "No description is available for this category.";

  return (
    <Dialog open={Boolean(category)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-lg! sm:max-w-2xl!">
        {category ? (
          <>
            <DialogHeader>
              <DialogTitle className="font-heading text-xl font-bold text-midnight">
                {name}
              </DialogTitle>
              <DialogDescription>
                Review accepted waste examples and collection pricing for this
                category.
              </DialogDescription>
            </DialogHeader>

            <div className="h-56 w-full overflow-hidden rounded-md border border-border bg-surface sm:h-64">
              <CategoryImage src={category.image} alt={`${name} category`} />
            </div>

            <div className="space-y-4">
              <p className="font-sans text-sm leading-6 text-ink/70">
                {description}
              </p>

              {acceptedWaste.length > 0 ? (
                <div>
                  <p className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/50">
                    Accepted waste examples
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {acceptedWaste.map((item, index) => (
                      <li
                        key={`${item}-${index}`}
                        className="rounded-md border border-forest/15 bg-mint/20 px-2 py-1 text-xs font-medium text-deep-green"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {hasPrice ? (
                <div className="flex items-center justify-between gap-3 rounded-md border border-deep-green/15 bg-mint/20 p-3">
                  <span className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-deep-green">
                    Price per kg
                  </span>
                  <span className="font-heading text-lg font-bold text-forest">
                    {formatPricePerKg(category.pricePerKg)}
                  </span>
                </div>
              ) : null}
            </div>

            <DialogFooter>
              <DialogClose
                render={<Button variant="outline" className="rounded-md" />}
              >
                Close
              </DialogClose>
              <Button
                type="button"
                onClick={onRequestPickup}
                className="rounded-md bg-forest text-white hover:bg-deep-green"
              >
                <Truck className="size-4" aria-hidden="true" />
                Request Pickup
              </Button>
            </DialogFooter>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
