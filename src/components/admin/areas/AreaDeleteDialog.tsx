"use client";

import {
  CircleAlert,
  LoaderCircle,
  Trash2,
} from "lucide-react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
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
import type { Area } from "@/lib/areas";

type AreaDeleteDialogProps = {
  area: Area | null;
  pending: boolean;
  error?: string | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: (area: Area) => void;
};

export function AreaDeleteDialog({
  area,
  pending,
  error = null,
  onOpenChange,
  onConfirm,
}: AreaDeleteDialogProps) {
  return (
    <AlertDialog open={Boolean(area)} onOpenChange={onOpenChange}>
      <AlertDialogContent className="rounded-lg! sm:max-w-lg!">
        {area ? (
          <>
            <AlertDialogHeader>
              <AlertDialogMedia className="rounded-md bg-destructive/10 text-destructive">
                <Trash2 className="size-5" aria-hidden="true" />
              </AlertDialogMedia>
              <AlertDialogTitle className="font-heading text-lg font-bold text-midnight">
                Delete &ldquo;{area.name}&rdquo;?
              </AlertDialogTitle>
              <AlertDialogDescription>
                This permanently removes the service area from the
                platform. Deletion is only allowed when no collection
                request references this area.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <div className="rounded-md border border-amber-500/30 bg-amber-50 p-3">
              <p className="font-heading text-sm font-semibold text-amber-900">
                Only unused areas can be deleted
              </p>
              <p className="mt-1 text-xs leading-5 text-ink/65">
                If existing collection requests reference this area,
                GreenCycle rejects deletion so historical request
                details remain intact. Deactivate the area instead to
                hide it from new requests.
              </p>
            </div>

            {error ? (
              <Alert
                variant="destructive"
                className="rounded-md border-destructive/20 bg-destructive/5"
              >
                <CircleAlert />
                <AlertTitle className="font-heading text-sm font-semibold">
                  Could not delete service area
                </AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : null}

            <AlertDialogFooter>
              <AlertDialogCancel
                disabled={pending}
                className="rounded-md"
              >
                Cancel
              </AlertDialogCancel>

              <AlertDialogAction
                variant="destructive"
                disabled={pending}
                onClick={() => onConfirm(area)}
                className="rounded-md"
              >
                {pending ? (
                  <LoaderCircle
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Trash2
                    className="size-4"
                    aria-hidden="true"
                  />
                )}
                {pending ? "Deleting..." : "Delete Area"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </>
        ) : null}
      </AlertDialogContent>
    </AlertDialog>
  );
}
