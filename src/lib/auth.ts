import { betterAuth } from "better-auth";
import { createAuthMiddleware, APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins/jwt";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { normalizeRole } from "@/lib/roles";
import { validateEmail, validateFullName, validatePassword, validatePhone } from "@/lib/validation";

const client = new MongoClient(process.env.MONGODB_URI as string);
export const db = client.db("GreenCycle");

function invalidInput(message: string) {
  return APIError.from("BAD_REQUEST", {
    message,
    code: "INVALID_INPUT",
  });
}

function roleNotAllowed() {
  return APIError.from("BAD_REQUEST", {
    message: "Role selection is not permitted.",
    code: "ROLE_NOT_ALLOWED",
  });
}

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },

  socialProviders: {
    google: {
      clientId:
        process.env.GOOGLE_CLIENT_ID || process.env.GOOGLE_ID || "",
      clientSecret:
        process.env.GOOGLE_CLIENT_SECRET || process.env.GOOGLE_SECRET || "",
    },
  },

  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google"],
    },
  },

  user: {
    additionalFields: {
      phone: {
        type: "string",
        required: false,
        input: true,
      },
      role: {
        type: "string",
        required: true,
        defaultValue: "customer",
        input: false,
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const name = typeof user.name === "string" ? user.name.trim() : "";
          const nameError = validateFullName(name);
          if (nameError) throw invalidInput(nameError);

          const email =
            typeof user.email === "string"
              ? user.email.trim().toLowerCase()
              : "";
          const emailError = validateEmail(email);
          if (emailError) throw invalidInput(emailError);

          if (
            user.phone !== undefined &&
            user.phone !== null &&
            user.phone !== ""
          ) {
            if (typeof user.phone !== "string") {
              throw invalidInput("Enter a valid phone number (10-15 digits).");
            }
            const phoneError = validatePhone(user.phone);
            if (phoneError) throw invalidInput(phoneError);
          }

          return {
            data: {
              ...user,
              name,
              email,
              ...(typeof user.phone === "string"
                ? { phone: user.phone.trim() }
                : {}),
              role: "customer",
            },
          };
        },
      },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      const body = (ctx.body ?? {}) as Record<string, unknown>;

      if (ctx.path === "/sign-up/email") {
        if ("role" in body) throw roleNotAllowed();

        const name = typeof body.name === "string" ? body.name : "";
        const nameError = validateFullName(name);
        if (nameError) throw invalidInput(nameError);

        const email = typeof body.email === "string" ? body.email : "";
        const emailError = validateEmail(email);
        if (emailError) throw invalidInput(emailError);

        if (typeof body.phone !== "string" || !body.phone.trim()) {
          throw invalidInput("Phone number is required.");
        }
        const phoneError = validatePhone(body.phone);
        if (phoneError) throw invalidInput(phoneError);

        const password = typeof body.password === "string" ? body.password : "";
        const passwordError = validatePassword(password);
        if (passwordError) throw invalidInput(passwordError);
      }

      if (ctx.path === "/update-user") {
        if ("role" in body) throw roleNotAllowed();

        if (body.name !== undefined) {
          if (typeof body.name !== "string") {
            throw invalidInput("Full name is required.");
          }
          const nameError = validateFullName(body.name);
          if (nameError) throw invalidInput(nameError);
        }

        if (body.phone !== undefined) {
          if (typeof body.phone !== "string") {
            throw invalidInput("Enter a valid phone number (10-15 digits).");
          }
          const phoneError = validatePhone(body.phone);
          if (phoneError) throw invalidInput(phoneError);
        }
      }
    }),
  },

  database: mongodbAdapter(db, {
    client,
  }),

  plugins: [
    nextCookies(),
    jwt({
      jwks: {
        keyPairConfig: { alg: "EdDSA" },
      },
      jwt: {
        issuer: process.env.JWT_ISSUER ?? "greencycle-auth",
        audience: process.env.JWT_AUDIENCE ?? "greencycle-api",
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          id: user.id,
          name: user.name,
          email: user.email,
          role: normalizeRole(user.role),
        }),
      },
    }),
  ],
});
