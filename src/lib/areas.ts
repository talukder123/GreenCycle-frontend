export type Area = {
  _id: string;
  name: string;
  city: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AreaStatusFilter = "all" | "active" | "inactive";

export type CreateAreaInput = {
  name: string;
  city: string;
  description: string;
};

export type UpdateAreaInput = {
  name?: string;
  city?: string;
  description?: string;
  isActive?: boolean;
};

export function formatAreaLabel(area: Area): string {
  return `${area.name} — ${area.city}`;
}

export function formatAreaDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
  }).format(date);
}
