"use client";

import Link from "next/link";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { CategoryImage } from "@/components/admin/categories/CategoryImage";
import { CategoryStatusBadge } from "@/components/admin/categories/CategoryStatusBadge";
import {
  formatPricePerKg,
  type Category,
} from "@/lib/categories";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type CategoryListTableProps = {
  categories: Category[];
  onView: (category: Category) => void;
  onDelete: (category: Category) => void;
};

const actionButtonClasses =
  "inline-flex h-8 items-center justify-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white";

function CategoryRowActions({
  category,
  onView,
  onDelete,
}: {
  category: Category;
  onView: (category: Category) => void;
  onDelete: (category: Category) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
      <button
        type="button"
        onClick={() => onView(category)}
        className={`${actionButtonClasses} border-deep-green/15 bg-white text-ink hover:border-forest/40 hover:bg-mint/30 hover:text-deep-green`}
      >
        <Eye className="size-3.5" aria-hidden="true" />
        View
      </button>

      <Link
        href={`/admin/categories/${category._id}`}
        className={`${actionButtonClasses} border-forest/25 bg-mint/20 text-deep-green hover:border-forest/50 hover:bg-mint/40`}
      >
        <Pencil className="size-3.5" aria-hidden="true" />
        Edit
      </Link>

      <button
        type="button"
        onClick={() => onDelete(category)}
        className={`${actionButtonClasses} border-destructive/20 bg-white text-destructive hover:border-destructive/40 hover:bg-destructive/10`}
      >
        <Trash2 className="size-3.5" aria-hidden="true" />
        Delete
      </button>
    </div>
  );
}

export function CategoryListTable({
  categories,
  onView,
  onDelete,
}: CategoryListTableProps) {
  return (
    <>
      <div className="mt-6 hidden rounded-lg border border-deep-green/15 bg-white shadow-sm lg:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-surface/70 hover:bg-surface/70">
              <TableHead className="pl-4 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/55">
                Image
              </TableHead>
              <TableHead className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/55">
                Name
              </TableHead>
              <TableHead className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/55">
                Description
              </TableHead>
              <TableHead className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/55">
                Price per kg
              </TableHead>
              <TableHead className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/55">
                Status
              </TableHead>
              <TableHead className="pr-4 text-right font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/55">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((category) => (
              <TableRow key={category._id}>
                <TableCell className="pl-4">
                  <div className="h-12 w-16 overflow-hidden rounded-md border border-border bg-surface">
                    <CategoryImage
                      src={category.image}
                      alt={`${category.name} category`}
                    />
                  </div>
                </TableCell>
                <TableCell>
                  <span className="font-heading text-sm font-semibold text-midnight">
                    {category.name}
                  </span>
                </TableCell>
                <TableCell className="max-w-md min-w-56 whitespace-normal!">
                  <p className="line-clamp-2 text-sm leading-6 text-ink/65">
                    {category.description}
                  </p>
                </TableCell>
                <TableCell>
                  <span className="font-heading text-sm font-semibold text-ink">
                    {formatPricePerKg(category.pricePerKg)}
                  </span>
                </TableCell>
                <TableCell>
                  <CategoryStatusBadge isActive={category.isActive} />
                </TableCell>
                <TableCell className="pr-4 text-right">
                  <CategoryRowActions
                    category={category}
                    onView={onView}
                    onDelete={onDelete}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="mt-6 space-y-3 lg:hidden">
        {categories.map((category) => (
          <li
            key={category._id}
            className="rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm"
          >
            <div className="flex gap-3">
              <div className="h-20 w-24 shrink-0 overflow-hidden rounded-md border border-border bg-surface">
                <CategoryImage
                  src={category.image}
                  alt={`${category.name} category`}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="font-heading text-base font-bold text-midnight">
                    {category.name}
                  </h2>
                  <CategoryStatusBadge isActive={category.isActive} />
                </div>
                <p className="mt-1 line-clamp-2 text-sm leading-5 text-ink/65">
                  {category.description}
                </p>
                <p className="mt-2 font-heading text-sm font-semibold text-forest">
                  {formatPricePerKg(category.pricePerKg)}
                </p>
              </div>
            </div>

            <div className="mt-4 border-t border-border pt-3">
              <CategoryRowActions
                category={category}
                onView={onView}
                onDelete={onDelete}
              />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
