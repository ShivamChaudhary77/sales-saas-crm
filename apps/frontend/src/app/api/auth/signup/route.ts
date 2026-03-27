import { NextRequest, NextResponse } from "next/server";

import { authCookieName, authCookieOptions } from "@/lib/auth-cookie";
import { SessionUser } from "@/lib/types";

const backendApiUrl = process.env.API_URL ?? "http://localhost:4000/api";

type BackendAuthResponse = {
  token: string;
  user: SessionUser;
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const response = await fetch(`${backendApiUrl}/auth/signup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const payload = (await response.json().catch(() => null)) as
      | BackendAuthResponse
      | { message?: string | string[] }
      | null;

    if (!response.ok) {
      return NextResponse.json(
        {
          message:
            (payload && "message" in payload ? payload.message : null) ??
            "Signup failed. Make sure the backend API and database are running, then run Prisma migrations.",
        },
        { status: response.status },
      );
    }

    const authPayload = payload as BackendAuthResponse;
    const nextResponse = NextResponse.json({ user: authPayload.user });
    nextResponse.cookies.set(authCookieName, authPayload.token, authCookieOptions);

    return nextResponse;
  } catch {
    return NextResponse.json(
      {
        message:
          "Signup failed because the backend API could not be reached. Start the NestJS server, ensure PostgreSQL is running, and run Prisma migrations.",
      },
      { status: 503 },
    );
  }
}
