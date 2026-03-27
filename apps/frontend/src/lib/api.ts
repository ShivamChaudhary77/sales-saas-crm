import {
  AuthResult,
  InviteUserResult,
  Lead,
  LeadMutationInput,
  Task,
  TaskCreateInput,
  TaskUpdateInput,
  TeamUser,
  UserRole,
} from "./types";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as
      | { message?: string | string[] }
      | null;

    const message = Array.isArray(payload?.message)
      ? payload.message.join(", ")
      : payload?.message;

    throw new Error(message || "Request failed.");
  }

  return (await response.json()) as T;
}

export function login(payload: { email: string; password: string }) {
  return request<AuthResult>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function signup(payload: {
  name: string;
  companyName?: string;
  email: string;
  password: string;
}) {
  return request<AuthResult>("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function logout() {
  return request<{ success: true }>("/api/auth/logout", {
    method: "POST",
  });
}

export function inviteUser(payload: {
  name: string;
  email: string;
  role: UserRole;
}) {
  return request<InviteUserResult>("/api/users/invite", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateUserRole(userId: string, payload: { role: UserRole }) {
  return request<TeamUser>(`/api/users/${userId}/role`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function createLead(payload: LeadMutationInput) {
  return request<Lead>("/api/leads", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateLead(leadId: string, payload: LeadMutationInput) {
  return request<Lead>(`/api/leads/${leadId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteLead(leadId: string) {
  return request<{ success: true }>(`/api/leads/${leadId}`, {
    method: "DELETE",
  });
}

export function moveLeadToStage(payload: { leadId: string; stageId: string }) {
  return request<Lead>("/api/pipeline/move", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function createTask(payload: TaskCreateInput) {
  return request<Task>("/api/tasks", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateTask(taskId: string, payload: TaskUpdateInput) {
  return request<Task>(`/api/tasks/${taskId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
