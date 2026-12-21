const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^\+?[0-9\s()-]+$/;

export function validateFullName(value: string): string | undefined {
  const name = value.trim();
  if (!name) return "Full name is required.";
  if (name.length < 2) return "Please enter at least 2 characters.";
  if (name.length > 100) return "Full name must be 100 characters or fewer.";
  return undefined;
}

export function validateEmail(value: string): string | undefined {
  const email = value.trim();
  if (!email) return "Email address is required.";
  if (!EMAIL_PATTERN.test(email)) return "Enter a valid email address.";
  if (email.length > 254) return "Email address is too long.";
  return undefined;
}

export function validatePhone(value: string): string | undefined {
  const phone = value.trim();
  if (!phone) return "Phone number is required.";
  const digits = phone.replace(/\D/g, "");
  if (!PHONE_PATTERN.test(phone) || digits.length < 10 || digits.length > 15) {
    return "Enter a valid phone number (10-15 digits).";
  }
  return undefined;
}

export function validatePassword(value: string): string | undefined {
  if (!value) return "Password is required.";
  if (value.length < 8) return "Use at least 8 characters.";
  if (value.length > 128) return "Password must be 128 characters or fewer.";
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
    return "Include at least one letter and one number.";
  }
  return undefined;
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string
): string | undefined {
  if (!confirmPassword) return "Please confirm your password.";
  if (confirmPassword !== password) return "Passwords do not match.";
  return undefined;
}

export function isValidPhone(value: unknown): value is string {
  return typeof value === "string" && validatePhone(value) === undefined;
}
