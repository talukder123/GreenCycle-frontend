export type Category = {
  _id: string;
  name: string;
  description: string;
  image: string;
  pricePerKg: number;
  acceptedWaste: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CategoryStatusFilter = "all" | "active" | "inactive";

export type CreateCategoryInput = {
  name: string;
  description: string;
  image: string;
  pricePerKg: number;
  acceptedWaste?: string[];
  isActive?: boolean;
};

export type UpdateCategoryInput = {
  name?: string;
  description?: string;
  image?: string;
  pricePerKg?: number;
  acceptedWaste?: string[];
  isActive?: boolean;
};

export function formatPricePerKg(value: number): string {
  return `৳${value.toFixed(2)} / kg`;
}

export function formatCategoryDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date);
}
