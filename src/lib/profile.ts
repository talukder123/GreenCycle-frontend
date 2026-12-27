import type { UserRole } from "@/lib/roles";

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  image: string | null;
  role: UserRole;
  emailVerified: boolean;
  createdAt: string | null;
  updatedAt: string | null;
};

export type UpdateProfileInput = {
  name?: string;
  phone?: string;
  image?: string | null;
};

export function getProfileInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return "";
  }

  const first = parts[0]?.charAt(0) ?? "";
  const last =
    parts.length > 1 ? parts[parts.length - 1]?.charAt(0) ?? "" : "";

  return `${first}${last}`.toUpperCase();
}
