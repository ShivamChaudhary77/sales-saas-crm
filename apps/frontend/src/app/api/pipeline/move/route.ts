import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

import { authCookieName } from "@/lib/auth-cookie";

const backendApiUrl = process.env.API_URL ?? "http://localhost:4000/api";

export async function PATCH(request: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get(authCookieName)?.value;

  if (!token) {
    return NextResponse.json({ message: "Authentication is required." }, { status: 401 });
  }

  const body = await request.json();
  const response = await fetch(`${backendApiUrl}/pipeline/move`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const payload = (await response.json().catch(() => null)) as
    | { message?: string | string[] }
    | Record<string, unknown>
    | null;

  if (!response.ok) {
    return NextResponse.json(
      {
        message:
          payload && "message" in payload ? payload.message : "Unable to move lead.",
      },
      { status: response.status },
    );
  }

  return NextResponse.json(payload);
}
