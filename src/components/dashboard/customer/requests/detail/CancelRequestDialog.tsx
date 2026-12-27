"use client";

import { CircleAlert, LoaderCircle, XCircle } from "lucide-react";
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

type CancelRequestDialogProps = {
  open: boolean;
  requestNumber: string;
  isCancelling: boolean;
  error: string | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

export function CancelRequestDialog({
  open,
  requestNumber,
  isCancelling,
  error,
  onOpenChange,
  onConfirm,
}: CancelRequestDialogProps) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isCancelling) {
          return;
        }

        onOpenChange(nextOpen);
      }}
    >
      <AlertDialogContent className="rounded-lg! sm:max-w-md!">
        <AlertDialogHeader>
          <AlertDialogMedia className="rounded-md bg-destructive/10 text-destructive">
            <XCircle className="size-5" aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle className="font-heading text-lg font-bold text-midnight">
            Cancel Collection Request?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This will cancel request{" "}
            <strong className="font-semibold text-ink">
              {requestNumber || "—"}
            </strong>
            . You can cancel only before collection starts, and this
            action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error ? (
          <Alert
            variant="destructive"
            className="rounded-md border-destructive/20 bg-destructive/5"
          >
            <CircleAlert />
            <AlertTitle className="font-heading font-semibold">
              Could not cancel request
            </AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={isCancelling}
            className="h-10 rounded-md border-forest/25 bg-white px-4 font-heading text-sm font-semibold text-deep-green hover:border-forest/50 hover:bg-mint/30 disabled:opacity-60"
          >
            Keep Request
          </AlertDialogCancel>

          <AlertDialogAction
            variant="destructive"
            disabled={isCancelling}
            onClick={onConfirm}
            className="h-10 rounded-md px-4 font-heading text-sm font-semibold disabled:opacity-60"
          >
            {isCancelling ? (
              <>
                <LoaderCircle
                  className="size-4 motion-safe:animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
                Cancelling...
              </>
            ) : (
              "Cancel Request"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
