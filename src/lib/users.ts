import { auth, db } from "@/lib/auth";
import { normalizeRole, type UserRole } from "@/lib/roles";
import {
  validateEmail,
  validateFullName,
  validatePassword,
  validatePhone,
} from "@/lib/validation";

export type PrivilegedRole = Exclude<UserRole, "customer">;

export type SafeUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  emailVerified: boolean;
  createdAt?: Date;
};

export type CreateUserInput = {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  password?: unknown;
};

export class UserServiceError extends Error {
  statusCode: number;
  code: string;

  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.name = "UserServiceError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

function validateAndNormalizeInput(input: CreateUserInput) {
  if (typeof input.name !== "string") {
    throw new UserServiceError(400, "INVALID_NAME", "Full name is required.");
  }
  const name = input.name.trim();
  const nameError = validateFullName(name);
  if (nameError) throw new UserServiceError(400, "INVALID_NAME", nameError);

  if (typeof input.email !== "string") {
    throw new UserServiceError(
      400,
      "INVALID_EMAIL",
      "Email address is required."
    );
  }
  const email = input.email.trim().toLowerCase();
  const emailError = validateEmail(email);
  if (emailError) throw new UserServiceError(400, "INVALID_EMAIL", emailError);

  if (typeof input.phone !== "string") {
    throw new UserServiceError(
      400,
      "INVALID_PHONE",
      "Phone number is required."
    );
  }
  const phone = input.phone.trim();
  const phoneError = validatePhone(phone);
  if (phoneError) throw new UserServiceError(400, "INVALID_PHONE", phoneError);

  if (typeof input.password !== "string") {
    throw new UserServiceError(
      400,
      "INVALID_PASSWORD",
      "Password is required."
    );
  }
  const passwordError = validatePassword(input.password);
  if (passwordError) {
    throw new UserServiceError(400, "INVALID_PASSWORD", passwordError);
  }

  return { name, email, phone, password: input.password };
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === 11000
  );
}

function toSafeUser(user: {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role?: string | null;
  emailVerified?: boolean;
  createdAt?: Date;
}): SafeUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: typeof user.phone === "string" ? user.phone : "",
    role: normalizeRole(user.role),
    emailVerified: Boolean(user.emailVerified),
    createdAt: user.createdAt,
  };
}

export async function createPrivilegedUser(
  input: CreateUserInput,
  role: PrivilegedRole
): Promise<SafeUser> {
  if (role !== "operator" && role !== "admin") {
    throw new UserServiceError(403, "ROLE_NOT_ALLOWED", "Invalid role.");
  }

  const data = validateAndNormalizeInput(input);
  const ctx = await auth.$context;

  const existing = await ctx.internalAdapter.findUserByEmail(data.email);
  if (existing) {
    throw new UserServiceError(
      409,
      "EMAIL_IN_USE",
      "An account with this email already exists."
    );
  }

  const passwordHash = await ctx.password.hash(data.password);
  let created;

  try {
    created = await ctx.internalAdapter.createUser(
      {
        name: data.name,
        email: data.email,
        phone: data.phone,
        emailVerified: false,
        role: "customer",
      },
      { method: "admin" }
    );
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new UserServiceError(
        409,
        "EMAIL_IN_USE",
        "An account with this email already exists."
      );
    }
    throw error;
  }

  try {
    await ctx.internalAdapter.linkAccount({
      userId: created.id,
      providerId: "credential",
      accountId: created.id,
      password: passwordHash,
    });

    const updated = await ctx.internalAdapter.updateUser(created.id, { role });
    return toSafeUser(updated);
  } catch (error) {
    await ctx.internalAdapter.deleteUser(created.id).catch(() => undefined);

    if (isDuplicateKeyError(error)) {
      throw new UserServiceError(
        409,
        "EMAIL_IN_USE",
        "An account with this email already exists."
      );
    }
    throw error;
  }
}

type OperatorDocument = {
  _id: unknown;
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
  emailVerified?: boolean;
  createdAt?: Date;
};

export async function listOperators(): Promise<SafeUser[]> {
  const operators = await db
    .collection("user")
    .find({ role: "operator" })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();

  return operators.map((operator) => {
    const doc = operator as unknown as OperatorDocument;

    return toSafeUser({
      id: String(doc._id),
      name: doc.name ?? "",
      email: doc.email ?? "",
      phone: doc.phone,
      role: doc.role,
      emailVerified: doc.emailVerified,
      createdAt: doc.createdAt,
    });
  });
}
