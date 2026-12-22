"use client";

import { Eye, Truck } from "lucide-react";
import { CategoryImage } from "@/components/admin/categories/CategoryImage";
import {
  formatPricePerKg,
  type Category,
} from "@/lib/categories";
import { Button } from "@/components/ui/button";

type PublicCategoryCardProps = {
  category: Category;
  onViewDetails: (category: Category) => void;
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

export function PublicCategoryCard({
  category,
  onViewDetails,
  onRequestPickup,
}: PublicCategoryCardProps) {
  const acceptedWaste = getAcceptedWasteExamples(category);
  const hasPrice =
    typeof category.pricePerKg === "number" &&
    Number.isFinite(category.pricePerKg);
  const name = category.name?.trim() || "Waste category";
  const description =
    category.description?.trim() ||
    "No description is available for this category.";

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg border border-deep-green/15 bg-white shadow-sm">
      <div className="aspect-[16/10] w-full overflow-hidden border-b border-deep-green/10 bg-surface">
        <CategoryImage src={category.image} alt={`${name} category`} />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h2 className="font-heading text-xl font-bold tracking-tight text-midnight">
          {name}
        </h2>
        <p className="mt-2 line-clamp-3 font-sans text-sm leading-6 text-ink/65">
          {description}
        </p>

        {acceptedWaste.length > 0 ? (
          <div className="mt-4">
            <p className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/50">
              Accepted waste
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

        <div className="mt-auto pt-5">
          {hasPrice ? (
            <div className="mb-4 flex items-center justify-between gap-3 border-t border-border pt-4">
              <span className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/50">
                Price per kg
              </span>
              <span className="font-heading text-lg font-bold text-forest">
                {formatPricePerKg(category.pricePerKg)}
              </span>
            </div>
          ) : null}

          <div className="grid gap-2 sm:grid-cols-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onViewDetails(category)}
              className="h-10 w-full rounded-md border-forest/25 bg-white text-deep-green hover:border-forest/50 hover:bg-mint/30"
            >
              <Eye className="size-4" aria-hidden="true" />
              View Details
            </Button>

            <Button
              type="button"
              onClick={onRequestPickup}
              className="h-10 w-full rounded-md bg-forest text-white hover:bg-deep-green"
            >
              <Truck className="size-4" aria-hidden="true" />
              Request Pickup
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
