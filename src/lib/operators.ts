export type OperatorProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  image: string | null;
  role: "operator";
  emailVerified: boolean;
  isBlocked: boolean;
  createdAt: string | null;
  updatedAt: string | null;
};

export function isActiveOperator(
  operator: OperatorProfile
): boolean {
  return operator.role === "operator" && !operator.isBlocked;
}

export function formatOperatorOption(
  operator: OperatorProfile
): string {
  const name = operator.name?.trim() || "Unnamed operator";
  const contact =
    operator.phone?.trim() || operator.email?.trim() || "";

  return contact ? `${name} — ${contact}` : name;
}
