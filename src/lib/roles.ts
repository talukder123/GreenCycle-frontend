export const USER_ROLES = ["customer", "operator", "admin"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export function normalizeRole(value: unknown): UserRole {
  if (
    typeof value === "string" &&
    (USER_ROLES as readonly string[]).includes(value)
  ) {
    return value as UserRole;
  }

  return "customer";
}

export function getDashboardPath(role: unknown): string {
  switch (normalizeRole(role)) {
    case "admin":
      return "/admin/dashboard";
    case "operator":
      return "/operator/dashboard";
    default:
      return "/dashboard";
  }
}

export function hasPhoneNumber(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}
