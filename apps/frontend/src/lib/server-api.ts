import "server-only";

import { cookies } from "next/headers";

import { authCookieName } from "./auth-cookie";
import { Lead, PipelineStage, SessionUser, Task, TeamUser } from "./types";

const backendApiUrl = process.env.API_URL ?? "http://localhost:4000/api";

async function requestWithToken<T>(
  path: string,
  token: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${backendApiUrl}${path}`, {
    cache: "no-store",
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    throw new Error("Request failed.");
  }

  return (await response.json()) as T;
}

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(authCookieName)?.value;

  if (!token) {
    return null;
  }

  try {
    const response = await requestWithToken<{ user: SessionUser }>("/auth/me", token);
    return response.user;
  } catch {
    return null;
  }
}

export async function getDashboardData() {
  const cookieStore = await cookies();
  const token = cookieStore.get(authCookieName)?.value;

  if (!token) {
    return {
      leads: [] as Lead[],
      tasks: [] as Task[],
      pipeline: [] as PipelineStage[],
      error: "Please log in to view your CRM dashboard.",
    };
  }

  const [leadsResult, tasksResult, pipelineResult] = await Promise.allSettled([
    requestWithToken<Lead[]>("/leads", token),
    requestWithToken<Task[]>("/tasks", token),
    requestWithToken<PipelineStage[]>("/pipeline", token),
  ]);

  const hasError = [leadsResult, tasksResult, pipelineResult].some(
    (result) => result.status === "rejected",
  );

  return {
    leads: leadsResult.status === "fulfilled" ? leadsResult.value : [],
    tasks: tasksResult.status === "fulfilled" ? tasksResult.value : [],
    pipeline: pipelineResult.status === "fulfilled" ? pipelineResult.value : [],
    error: hasError
      ? "The dashboard loaded without backend data. Start the NestJS API and PostgreSQL to see live CRM records."
      : null,
  };
}

export async function getTeamUsers() {
  const cookieStore = await cookies();
  const token = cookieStore.get(authCookieName)?.value;

  if (!token) {
    return [];
  }

  try {
    return await requestWithToken<TeamUser[]>("/users", token);
  } catch {
    return [];
  }
}

export async function getLeadManagementData() {
  const cookieStore = await cookies();
  const token = cookieStore.get(authCookieName)?.value;

  if (!token) {
    return {
      leads: [] as Lead[],
      users: [] as TeamUser[],
      tasks: [] as Task[],
    };
  }

  const [leads, users, tasks] = await Promise.all([
    requestWithToken<Lead[]>("/leads", token).catch(() => [] as Lead[]),
    requestWithToken<TeamUser[]>("/users", token).catch(() => [] as TeamUser[]),
    requestWithToken<Task[]>("/tasks", token).catch(() => [] as Task[]),
  ]);

  return { leads, users, tasks };
}

export async function getTaskManagementData() {
  const cookieStore = await cookies();
  const token = cookieStore.get(authCookieName)?.value;

  if (!token) {
    return {
      tasks: [] as Task[],
      users: [] as TeamUser[],
      leads: [] as Lead[],
    };
  }

  const [tasks, users, leads] = await Promise.all([
    requestWithToken<Task[]>("/tasks", token).catch(() => [] as Task[]),
    requestWithToken<TeamUser[]>("/users", token).catch(() => [] as TeamUser[]),
    requestWithToken<Lead[]>("/leads", token).catch(() => [] as Lead[]),
  ]);

  return { tasks, users, leads };
}

export async function getPipelineBoardData() {
  const cookieStore = await cookies();
  const token = cookieStore.get(authCookieName)?.value;

  if (!token) {
    return {
      stages: [] as PipelineStage[],
      users: [] as TeamUser[],
    };
  }

  const [stages, users] = await Promise.all([
    requestWithToken<PipelineStage[]>("/pipeline", token).catch(() => [] as PipelineStage[]),
    requestWithToken<TeamUser[]>("/users", token).catch(() => [] as TeamUser[]),
  ]);

  return { stages, users };
}
