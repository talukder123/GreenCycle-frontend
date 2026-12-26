"use client";

import { useEffect, useRef } from "react";
import {
  CircleAlert,
  RefreshCw,
} from "lucide-react";
import { FormField } from "@/components/dashboard/customer/request-pickup/FormField";
import {
  inputClasses,
  selectTriggerClasses,
  smallOutlineButtonClasses,
  textareaClasses,
} from "@/components/dashboard/customer/request-pickup/form-styles";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { formatAreaLabel, type Area } from "@/lib/areas";
import {
  MAX_PICKUP_ADDRESS_LENGTH,
  MAX_PICKUP_INSTRUCTIONS_LENGTH,
  PICKUP_TIME_SLOTS,
  getAreaById,
  getTodayDateInputValue,
  type RequestPickupFieldErrors,
} from "@/lib/request-pickup";

type PickupDetailsStepProps = {
  address: string;
  areaId: string;
  preferredDate: string;
  preferredTimeSlot: string;
  instructions: string;
  errors: RequestPickupFieldErrors;
  areas: Area[];
  areasLoading: boolean;
  areasError: string | null;
  onRetryAreas: () => void;
  onAddressChange: (value: string) => void;
  onAreaChange: (value: string) => void;
  onDateChange: (value: string) => void;
  onTimeSlotChange: (value: string) => void;
  onInstructionsChange: (value: string) => void;
};

export function PickupDetailsStep({
  address,
  areaId,
  preferredDate,
  preferredTimeSlot,
  instructions,
  errors,
  areas,
  areasLoading,
  areasError,
  onRetryAreas,
  onAddressChange,
  onAreaChange,
  onDateChange,
  onTimeSlotChange,
  onInstructionsChange,
}: PickupDetailsStepProps) {
  const dateInputRef = useRef<HTMLInputElement>(null);
  const selectedArea = getAreaById(areas, areaId);

  useEffect(() => {
    if (dateInputRef.current) {
      dateInputRef.current.min = getTodayDateInputValue();
    }
  }, []);

  return (
    <div className="space-y-5">
      <FormField
        id="pickup-address"
        label="Pickup Address"
        required
        error={errors.address}
        hint={`${address.length}/${MAX_PICKUP_ADDRESS_LENGTH}`}
      >
        <Textarea
          id="pickup-address"
          name="pickupAddress"
          maxLength={MAX_PICKUP_ADDRESS_LENGTH}
          placeholder="House, road, block, landmark, and any delivery notes for the pickup location."
          value={address}
          onChange={(event) =>
            onAddressChange(event.target.value)
          }
          aria-invalid={Boolean(errors.address)}
          aria-describedby={
            errors.address ? "pickup-address-error" : undefined
          }
          className={textareaClasses}
        />
      </FormField>

      {areasLoading ? (
        <FormField
          id="pickup-area"
          label="Pickup Area"
          required
          hint="Loading service areas..."
        >
          <div aria-busy="true">
            <span className="sr-only">
              Loading pickup areas...
            </span>
            <Skeleton
              aria-hidden="true"
              className="h-11 w-full rounded-md"
            />
          </div>
        </FormField>
      ) : areasError ? (
        <FormField
          id="pickup-area"
          label="Pickup Area"
          required
          error={errors.areaId}
        >
          <div className="rounded-lg border border-destructive/20 bg-white p-4">
            <Alert
              variant="destructive"
              className="rounded-md border-destructive/20 bg-destructive/5"
            >
              <CircleAlert />
              <AlertTitle className="font-heading font-semibold">
                Could not load pickup areas
              </AlertTitle>
              <AlertDescription>{areasError}</AlertDescription>
            </Alert>

            <Button
              type="button"
              variant="outline"
              onClick={onRetryAreas}
              className={`mt-3 ${smallOutlineButtonClasses}`}
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Try again
            </Button>
          </div>
        </FormField>
      ) : areas.length === 0 ? (
        <FormField
          id="pickup-area"
          label="Pickup Area"
          required
          error={errors.areaId}
        >
          <div className="rounded-md border border-dashed border-deep-green/20 bg-slate-50 px-4 py-5 text-center">
            <p className="font-heading text-sm font-semibold text-midnight">
              No pickup areas available
            </p>
            <p className="mx-auto mt-1 max-w-sm font-sans text-xs leading-5 text-ink/55">
              Active service areas are not available right now.
              Please check back later or refresh this list.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={onRetryAreas}
              className={`mt-3 ${smallOutlineButtonClasses}`}
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Refresh areas
            </Button>
          </div>
        </FormField>
      ) : (
        <FormField
          id="pickup-area"
          label="Pickup Area"
          required
          error={errors.areaId}
          hint="Only active service areas are shown."
        >
          <Select
            value={areaId || null}
            onValueChange={(value) =>
              onAreaChange(
                typeof value === "string" ? value : ""
              )
            }
          >
            <SelectTrigger
              id="pickup-area"
              aria-invalid={Boolean(errors.areaId)}
              aria-describedby={
                errors.areaId ? "pickup-area-error" : undefined
              }
              className={selectTriggerClasses}
            >
              <SelectValue placeholder="Select a pickup area">
                {(value: unknown) => {
                  if (typeof value !== "string" || !value) {
                    return "Select a pickup area";
                  }

                  const area = areas.find(
                    (item) => item._id === value
                  );

                  return area
                    ? formatAreaLabel(area)
                    : "Select a pickup area";
                }}
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="rounded-md!">
              {areas.map((area) => (
                <SelectItem key={area._id} value={area._id}>
                  {formatAreaLabel(area)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {selectedArea ? (
            <p className="mt-1.5 font-sans text-xs leading-5 text-ink/55">
              {selectedArea.description}
            </p>
          ) : null}
        </FormField>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="preferred-date"
          label="Preferred Pickup Date"
          required
          error={errors.preferredDate}
          hint="Today or later."
        >
          <Input
            ref={dateInputRef}
            id="preferred-date"
            name="preferredDate"
            type="date"
            value={preferredDate}
            onChange={(event) =>
              onDateChange(event.target.value)
            }
            aria-invalid={Boolean(errors.preferredDate)}
            aria-describedby={
              errors.preferredDate
                ? "preferred-date-error"
                : undefined
            }
            className={inputClasses}
          />
        </FormField>

        <FormField
          id="preferred-time-slot"
          label="Preferred Time Slot"
          required
          error={errors.preferredTimeSlot}
        >
          <Select
            value={preferredTimeSlot || null}
            onValueChange={(value) =>
              onTimeSlotChange(
                typeof value === "string" ? value : ""
              )
            }
          >
            <SelectTrigger
              id="preferred-time-slot"
              aria-invalid={Boolean(errors.preferredTimeSlot)}
              aria-describedby={
                errors.preferredTimeSlot
                  ? "preferred-time-slot-error"
                  : undefined
              }
              className={selectTriggerClasses}
            >
              <SelectValue placeholder="Select a time slot">
                {(value: unknown) =>
                  typeof value === "string" && value
                    ? value
                    : "Select a time slot"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="rounded-md!">
              {PICKUP_TIME_SLOTS.map((slot) => (
                <SelectItem key={slot} value={slot}>
                  {slot}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      </div>

      <FormField
        id="pickup-instructions"
        label="Additional Pickup Instructions"
        optional
        error={errors.instructions}
        hint={`${instructions.length}/${MAX_PICKUP_INSTRUCTIONS_LENGTH}`}
      >
        <Textarea
          id="pickup-instructions"
          name="pickupInstructions"
          maxLength={MAX_PICKUP_INSTRUCTIONS_LENGTH}
          placeholder="Gate code, best time to call, where the waste will be placed, or any other helpful notes."
          value={instructions}
          onChange={(event) =>
            onInstructionsChange(event.target.value)
          }
          aria-invalid={Boolean(errors.instructions)}
          aria-describedby={
            errors.instructions
              ? "pickup-instructions-error"
              : undefined
          }
          className={textareaClasses}
        />
      </FormField>
    </div>
  );
}
