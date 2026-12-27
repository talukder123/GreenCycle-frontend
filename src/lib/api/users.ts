import { apiRequest } from "@/lib/api/client";
import type { UpdateProfileInput, UserProfile } from "@/lib/profile";

export const usersApi = {
  getMe(): Promise<UserProfile> {
    return apiRequest<UserProfile>("/users/me");
  },

  updateMe(input: UpdateProfileInput): Promise<UserProfile> {
    return apiRequest<UserProfile>("/users/me", {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
};
