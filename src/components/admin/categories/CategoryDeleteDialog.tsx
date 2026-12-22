"use client";

import { LoaderCircle, PowerOff, Trash2 } from "lucide-react";
import type { Category } from "@/lib/categories";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type CategoryDeleteDialogProps = {
  category: Category | null;
  pendingAction?: "deactivate" | "delete" | null;
  onOpenChange: (open: boolean) => void;
  onDeactivate: (category: Category) => void;
  onDelete: (category: Category) => void;
};

export function CategoryDeleteDialog({
  category,
  pendingAction = null,
  onOpenChange,
  onDeactivate,
  onDelete,
}: CategoryDeleteDialogProps) {
  const isPending = pendingAction !== null;

  return (
    <AlertDialog open={Boolean(category)} onOpenChange={onOpenChange}>
      <AlertDialogContent className="rounded-lg! sm:max-w-lg!">
        {category ? (
          <>
            <AlertDialogHeader>
              <AlertDialogMedia className="rounded-md bg-destructive/10 text-destructive">
                <Trash2 className="size-5" aria-hidden="true" />
              </AlertDialogMedia>
              <AlertDialogTitle className="font-heading text-lg font-bold text-midnight">
                Remove &ldquo;{category.name}&rdquo;?
              </AlertDialogTitle>
              <AlertDialogDescription>
                Choose how to handle this category. Categories already used in
                collection records must be deactivated instead of permanently
                deleted. Automated usage checks are pending until the Request
                module is implemented.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <div className="grid gap-3">
              <div className="rounded-md border border-forest/20 bg-mint/20 p-3">
                <p className="font-heading text-sm font-semibold text-deep-green">
                  Deactivate category
                </p>
                <p className="mt-1 text-xs leading-5 text-ink/65">
                  Recommended if this category may appear in collection
                  records. It will no longer be offered for new requests, while
                  existing requests keep their saved category details and
                  prices.
                </p>
              </div>

              <div className="rounded-md border border-destructive/20 bg-destructive/5 p-3">
                <p className="font-heading text-sm font-semibold text-destructive">
                  Delete permanently
                </p>
                <p className="mt-1 text-xs leading-5 text-ink/65">
                  Only use this when the category is not used by any collection
                  records. Permanent deletion cannot be undone. Reference
                  enforcement will be added once the Request module exists.
                </p>
              </div>
            </div>

            <AlertDialogFooter>
              <AlertDialogCancel
                disabled={isPending}
                className="rounded-md"
              >
                Cancel
              </AlertDialogCancel>

              {category.isActive ? (
                <AlertDialogAction
                  variant="outline"
                  disabled={isPending}
                  onClick={() => onDeactivate(category)}
                  className="rounded-md border-forest/30 bg-white text-deep-green hover:bg-mint/40"
                >
                  {pendingAction === "deactivate" ? (
                    <LoaderCircle
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <PowerOff className="size-4" aria-hidden="true" />
                  )}
                  Deactivate
                </AlertDialogAction>
              ) : null}

              <AlertDialogAction
                variant="destructive"
                disabled={isPending}
                onClick={() => onDelete(category)}
                className="rounded-md"
              >
                {pendingAction === "delete" ? (
                  <LoaderCircle
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Trash2 className="size-4" aria-hidden="true" />
                )}
                Delete Permanently
              </AlertDialogAction>
            </AlertDialogFooter>
          </>
        ) : null}
      </AlertDialogContent>
    </AlertDialog>
  );
}
