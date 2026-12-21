import { NextResponse } from "next/server";
import { getRequestSession } from "@/lib/auth-server";
import { normalizeRole } from "@/lib/roles";
import { createPrivilegedUser, UserServiceError } from "@/lib/users";

export async function POST(request: Request) {
  try {
    const session = await getRequestSession(request);

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Authentication is required." },
        { status: 401 }
      );
    }

    if (normalizeRole(session.user.role) !== "admin") {
      return NextResponse.json(
        { success: false, message: "Admin access is required." },
        { status: 403 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid request body." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, message: "Invalid request body." },
        { status: 400 }
      );
    }

    const payload = body as Record<string, unknown>;

    if ("role" in payload) {
      return NextResponse.json(
        {
          success: false,
          code: "ROLE_NOT_ALLOWED",
          message: "Role cannot be supplied by the client.",
        },
        { status: 400 }
      );
    }

    const user = await createPrivilegedUser(
      {
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        password: payload.password,
      },
      "operator"
    );

    return NextResponse.json(
      {
        success: true,
        message: "Operator account created.",
        user,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof UserServiceError) {
      return NextResponse.json(
        {
          success: false,
          code: error.code,
          message: error.message,
        },
        { status: error.statusCode }
      );
    }

    console.error("Failed to create operator account:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Could not create the operator account. Please try again.",
      },
      { status: 500 }
    );
  }
}
