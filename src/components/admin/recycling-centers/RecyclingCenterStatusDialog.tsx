"use client";

import { useRef, useState } from "react";
import {
  CheckCircle2,
  CircleAlert,
  LoaderCircle,
  PowerOff,
} from "lucide-react";
import { toast } from "sonner";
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
import { getApiErrorMessage } from "@/lib/api/client";
import { recyclingCentersApi } from "@/lib/api/recycling-centers";
import type { RecyclingCenter } from "@/lib/recycling-centers";

export function RecyclingCenterStatusDialog({
  center,
  onOpenChange,
  onUpdated,
}: {
  center: RecyclingCenter;
  onOpenChange: (open: boolean) => void;
  onUpdated: (center: RecyclingCenter) => void;
}) {
  const isActivating = !center.isActive;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lockRef = useRef(false);

  async function handleConfirm() {
    if (lockRef.current) {
      return;
    }

    lockRef.current = true;
    setIsSubmitting(true);
    setError(null);

    try {
      const updated = await recyclingCentersApi.updateStatus(
        center._id,
        !center.isActive
      );

      toast.success(
        updated.isActive
          ? "Recycling center activated"
          : "Recycling center deactivated",
        {
          description: updated.isActive
            ? `"${updated.name}" is active again.`
            : `"${updated.name}" is now inactive.`,
        }
      );

      onUpdated(updated);
      onOpenChange(false);
    } catch (statusError) {
      const message = getApiErrorMessage(
        statusError,
        "Could not update recycling center status."
      );

      setError(message);
      toast.error("Could not update recycling center status", {
        description: message,
      });
    } finally {
      lockRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        if (!open && isSubmitting) return;
        if (!open) onOpenChange(false);
      }}
    >
      <AlertDialogContent className="rounded-lg! sm:max-w-md!">
        <AlertDialogHeader>
          <AlertDialogMedia
            className={
              isActivating
                ? "rounded-md bg-mint/30 text-deep-green"
                : "rounded-md bg-amber-50 text-amber-700"
            }
          >
            {isActivating ? (
              <CheckCircle2 className="size-5" aria-hidden="true" />
            ) : (
              <PowerOff className="size-5" aria-hidden="true" />
            )}
          </AlertDialogMedia>
          <AlertDialogTitle className="font-heading text-lg font-bold text-midnight">
            {isActivating
              ? "Activate Recycling Center?"
              : "Deactivate Recycling Center?"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {isActivating
              ? `"${center.name}" will be selectable for new recycling records again.`
              : `"${center.name}" will no longer be selectable for new recycling records. Existing records keep their saved center details.`}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error ? (
          <Alert
            variant="destructive"
            className="rounded-md border-destructive/20 bg-destructive/5"
          >
            <CircleAlert />
            <AlertTitle className="font-heading text-sm font-semibold">
              Could not update recycling center status
            </AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={isSubmitting}
            className="h-10 rounded-md border-forest/25 bg-white px-4 font-heading text-sm font-semibold text-deep-green hover:border-forest/50 hover:bg-mint/30 disabled:opacity-60"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant={isActivating ? undefined : "destructive"}
            disabled={isSubmitting}
            onClick={() => void handleConfirm()}
            className="h-10 rounded-md px-4 font-heading text-sm font-semibold disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <LoaderCircle
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
                Updating...
              </>
            ) : isActivating ? (
              "Activate"
            ) : (
              "Deactivate"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
