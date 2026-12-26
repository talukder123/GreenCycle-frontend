"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";
import { PaymentStatusBadge } from "@/components/requests/PaymentStatusBadge";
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
import {
  formatPaymentAmount,
  formatPaymentProvider,
  type PaymentDto,
} from "@/lib/payments";
import { formatDateTime } from "@/lib/requests";

const detailLabelClasses =
  "font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/45";

async function copyTransactionId(paymentId: string): Promise<void> {
  try {
    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard ||
      typeof navigator.clipboard.writeText !== "function"
    ) {
      throw new Error("Clipboard is unavailable.");
    }

    await navigator.clipboard.writeText(paymentId);

    toast.success("Transaction ID copied", {
      description: "The full transaction ID is now on your clipboard.",
    });
  } catch {
    toast.error("Could not copy transaction ID", {
      description:
        "You can select and copy the ID directly from the details above.",
    });
  }
}

function GatewayField({
  label,
  value,
  emptyLabel = "Not available",
  mono = false,
}: {
  label: string;
  value: string | null | undefined;
  emptyLabel?: string;
  mono?: boolean;
}) {
  const hasValue =
    typeof value === "string" && value.trim().length > 0;

  return (
    <div>
      <dt className={detailLabelClasses}>{label}</dt>
      <dd
        className={`mt-1 break-all ${
          mono ? "font-mono text-[11px]" : "font-sans text-xs"
        } ${hasValue ? "text-ink/75" : "text-ink/45"}`}
      >
        {hasValue ? value : emptyLabel}
      </dd>
    </div>
  );
}

export function PaymentDetailsDialog({
  payment,
  onOpenChange,
}: {
  payment: PaymentDto | null;
  onOpenChange: (open: boolean) => void;
}) {
  const requestNumber = payment?.requestNumber?.trim() || "—";
  const hasPaymentId =
    typeof payment?.paymentId === "string" &&
    payment.paymentId.trim().length > 0;

  return (
    <Dialog open={Boolean(payment)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-lg! sm:max-w-xl!">
        {payment ? (
          <>
            <DialogHeader>
              <DialogTitle className="font-heading text-lg font-bold text-midnight">
                Payment Details
              </DialogTitle>
              <DialogDescription>
                Review this payment transaction. Card numbers, CVC, and
                gateway secrets are never stored or displayed.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 rounded-md border border-deep-green/15 bg-slate-50/60 p-4">
                <div className="min-w-0">
                  <p className={detailLabelClasses}>
                    Request Number
                  </p>
                  <p className="mt-1 break-all font-heading text-sm font-semibold text-midnight">
                    {requestNumber}
                  </p>
                </div>
                <PaymentStatusBadge status={payment.status} />
              </div>

              <dl className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-md border border-deep-green/15 bg-white p-3 sm:col-span-2">
                  <dt className={detailLabelClasses}>
                    Transaction ID
                  </dt>
                  <dd className="mt-1.5 flex items-start gap-2">
                    <span className="min-w-0 flex-1 break-all font-mono text-[11px] leading-5 text-ink/80">
                      {hasPaymentId ? payment.paymentId : "—"}
                    </span>
                    {hasPaymentId ? (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          void copyTransactionId(
                            payment.paymentId
                          )
                        }
                        aria-label="Copy transaction ID"
                        className="h-8 shrink-0 rounded-md border-forest/25 bg-white px-2 font-heading text-[11px] font-semibold text-deep-green hover:border-forest/50 hover:bg-mint/30"
                      >
                        <Copy
                          className="size-3.5"
                          aria-hidden="true"
                        />
                        Copy
                      </Button>
                    ) : null}
                  </dd>
                </div>

                <div className="rounded-md border border-deep-green/15 bg-white p-3">
                  <dt className={detailLabelClasses}>
                    Payment Amount
                  </dt>
                  <dd className="mt-1 font-heading text-sm font-semibold text-forest tabular-nums">
                    {formatPaymentAmount(payment.amountMinor)}
                  </dd>
                </div>

                <div className="rounded-md border border-deep-green/15 bg-white p-3">
                  <dt className={detailLabelClasses}>
                    Payment Method
                  </dt>
                  <dd className="mt-1 font-sans text-xs text-ink/75">
                    {formatPaymentProvider(payment.provider)}
                  </dd>
                </div>

                <div className="rounded-md border border-deep-green/15 bg-white p-3">
                  <dt className={detailLabelClasses}>
                    Payment Date
                  </dt>
                  <dd className="mt-1 font-sans text-xs text-ink/75">
                    {formatDateTime(payment.createdAt)}
                  </dd>
                </div>

                <div className="rounded-md border border-deep-green/15 bg-white p-3">
                  <dt className={detailLabelClasses}>
                    Payment Status
                  </dt>
                  <dd className="mt-1.5">
                    <PaymentStatusBadge status={payment.status} />
                  </dd>
                </div>
              </dl>

              <section className="rounded-md border border-border bg-slate-50/60 p-4">
                <h3 className="font-heading text-sm font-bold text-midnight">
                  Gateway Reference
                </h3>
                <p className="mt-0.5 font-sans text-xs leading-5 text-ink/55">
                  Safe references returned by the payment gateway.
                </p>

                <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                  <GatewayField
                    label="Provider"
                    value={formatPaymentProvider(payment.provider)}
                  />
                  <GatewayField
                    label="Stripe Session ID"
                    value={payment.sessionId}
                    mono
                  />
                  <GatewayField
                    label="Stripe Payment Intent ID"
                    value={payment.paymentIntentId}
                    mono
                  />
                  <GatewayField
                    label="Failure Reason"
                    value={payment.failureReason}
                    emptyLabel="None"
                  />
                  <GatewayField
                    label="Verified At"
                    value={
                      payment.verifiedAt
                        ? formatDateTime(payment.verifiedAt)
                        : null
                    }
                    emptyLabel="Not verified yet"
                  />
                  <GatewayField
                    label="Checkout Expires At"
                    value={
                      payment.expiresAt
                        ? formatDateTime(payment.expiresAt)
                        : null
                    }
                  />
                  <GatewayField
                    label="Last Updated"
                    value={
                      payment.updatedAt
                        ? formatDateTime(payment.updatedAt)
                        : null
                    }
                  />
                </dl>
              </section>
            </div>

            <DialogFooter>
              <DialogClose
                render={
                  <Button
                    variant="outline"
                    className="rounded-md border-forest/25 bg-white text-deep-green hover:bg-mint/30"
                  />
                }
              >
                Close
              </DialogClose>
            </DialogFooter>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
