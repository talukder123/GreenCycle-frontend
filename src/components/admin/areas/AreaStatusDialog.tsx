"use client";

import {
  CheckCircle2,
  CircleAlert,
  LoaderCircle,
  PowerOff,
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

type AreaStatusDialogProps = {
  area: Area | null;
  pending: boolean;
  error?: string | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: (area: Area) => void;
};

export function AreaStatusDialog({
  area,
  pending,
  error = null,
  onOpenChange,
  onConfirm,
}: AreaStatusDialogProps) {
  return (
    <AlertDialog open={Boolean(area)} onOpenChange={onOpenChange}>
      <AlertDialogContent className="rounded-lg! sm:max-w-lg!">
        {area ? (
          <>
            <AlertDialogHeader>
              <AlertDialogMedia
                className={
                  area.isActive
                    ? "rounded-md bg-amber-50 text-amber-700"
                    : "rounded-md bg-mint/30 text-deep-green"
                }
              >
                {area.isActive ? (
                  <PowerOff className="size-5" aria-hidden="true" />
                ) : (
                  <CheckCircle2
                    className="size-5"
                    aria-hidden="true"
                  />
                )}
              </AlertDialogMedia>
              <AlertDialogTitle className="font-heading text-lg font-bold text-midnight">
                {area.isActive ? "Deactivate" : "Activate"}{" "}
                &ldquo;{area.name}&rdquo;?
              </AlertDialogTitle>
              <AlertDialogDescription>
                {area.isActive
                  ? "Customers will no longer be able to select this area for new collection requests. Existing requests keep their saved area information, and this area remains visible in your admin list."
                  : "This area will become available to customers when they create new collection requests."}
              </AlertDialogDescription>
            </AlertDialogHeader>

            {error ? (
              <Alert
                variant="destructive"
                className="rounded-md border-destructive/20 bg-destructive/5"
              >
                <CircleAlert />
                <AlertTitle className="font-heading text-sm font-semibold">
                  Could not update service area status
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
                disabled={pending}
                onClick={() => onConfirm(area)}
                className={
                  area.isActive
                    ? "rounded-md border border-amber-500/30 bg-amber-50 text-amber-900 hover:bg-amber-100"
                    : "rounded-md bg-forest text-white hover:bg-deep-green"
                }
              >
                {pending ? (
                  <LoaderCircle
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : area.isActive ? (
                  <PowerOff
                    className="size-4"
                    aria-hidden="true"
                  />
                ) : (
                  <CheckCircle2
                    className="size-4"
                    aria-hidden="true"
                  />
                )}
                {pending
                  ? area.isActive
                    ? "Deactivating..."
                    : "Activating..."
                  : area.isActive
                    ? "Deactivate Area"
                    : "Activate Area"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </>
        ) : null}
      </AlertDialogContent>
    </AlertDialog>
  );
}
