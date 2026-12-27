import { apiRequest } from "@/lib/api/client";
import {
  buildPaginationQuery,
  type PaginatedResult,
  type PaginationParams,
} from "@/lib/pagination";
import type {
  Category,
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/lib/categories";

export const categoriesApi = {
  getAll(
    params: PaginationParams = {}
  ): Promise<PaginatedResult<Category>> {
    return apiRequest<PaginatedResult<Category>>(
      `/categories${buildPaginationQuery(params)}`
    );
  },

  getActive(): Promise<Category[]> {
    return apiRequest<Category[]>("/categories/active", { skipAuth: true });
  },

  getById(id: string): Promise<Category> {
    return apiRequest<Category>(`/categories/${encodeURIComponent(id)}`);
  },

  async create(input: CreateCategoryInput): Promise<Category> {
    const { isActive, ...createPayload } = input;
    const created = await apiRequest<Category>("/categories", {
      method: "POST",
      body: JSON.stringify(createPayload),
    });

    if (isActive === false && created.isActive) {
      return apiRequest<Category>(
        `/categories/${encodeURIComponent(created._id)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ isActive: false }),
        }
      );
    }

    return created;
  },

  update(id: string, input: UpdateCategoryInput): Promise<Category> {
    return apiRequest<Category>(
      `/categories/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify(input),
      }
    );
  },

  delete(id: string): Promise<void> {
    return apiRequest<void>(`/categories/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },
};
