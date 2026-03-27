import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

import { authCookieName } from "@/lib/auth-cookie";

const backendApiUrl = process.env.API_URL ?? "http://localhost:4000/api";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(request: NextRequest, context: RouteContext) {
  const cookieStore = await cookies();
  const token = cookieStore.get(authCookieName)?.value;

  if (!token) {
    return NextResponse.json({ message: "Authentication is required." }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const response = await fetch(`${backendApiUrl}/leads/${id}`, {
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
          payload && "message" in payload ? payload.message : "Unable to update lead.",
      },
      { status: response.status },
    );
  }

  return NextResponse.json(payload);
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const cookieStore = await cookies();
  const token = cookieStore.get(authCookieName)?.value;

  if (!token) {
    return NextResponse.json({ message: "Authentication is required." }, { status: 401 });
  }

  const { id } = await context.params;
  const response = await fetch(`${backendApiUrl}/leads/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  const payload = (await response.json().catch(() => null)) as
    | { message?: string | string[] }
    | Record<string, unknown>
    | null;

  if (!response.ok) {
    return NextResponse.json(
      {
        message:
          payload && "message" in payload ? payload.message : "Unable to delete lead.",
      },
      { status: response.status },
    );
  }

  return NextResponse.json(payload);
}
