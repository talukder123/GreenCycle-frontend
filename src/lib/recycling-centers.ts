export type RecyclingCenter = {
  _id: string;
  name: string;
  location: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type RecyclingCenterStatusFilter = "all" | "active" | "inactive";

export type CreateRecyclingCenterInput = {
  name: string;
  location: string;
  description: string;
};

export type UpdateRecyclingCenterInput = {
  name?: string;
  location?: string;
  description?: string;
  isActive?: boolean;
};
