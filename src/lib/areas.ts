export type Area = {
  _id: string;
  name: string;
  city: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export function formatAreaLabel(area: Area): string {
  return `${area.name} — ${area.city}`;
}
