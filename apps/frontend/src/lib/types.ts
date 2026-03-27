export type UserRole = "admin" | "counselor";
export type LeadStatus = "NEW" | "QUALIFIED" | "PROPOSAL" | "WON" | "LOST";
export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";

export type SessionUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  tenantId: string;
  tenantName: string;
};

export type AuthResult = {
  user: SessionUser;
};

export type TeamUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  tenantId: string;
  createdAt: string;
};

export type InviteUserResult = {
  message: string;
  temporaryPassword: string;
  user: TeamUser;
};

export type Lead = {
  id: string;
  tenantId: string;
  name: string;
  company: string;
  email: string;
  status: LeadStatus;
  value: number;
  createdAt: string;
  updatedAt: string;
  stage: {
    id: string;
    name: string;
    order: number;
  } | null;
  owner: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  } | null;
};

export type LeadMutationInput = {
  name: string;
  company: string;
  email: string;
  status: LeadStatus;
  value: number;
  ownerId?: string;
};

export type Task = {
  id: string;
  tenantId: string;
  title: string;
  notes: string | null;
  status: TaskStatus;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  assignee: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  } | null;
  lead: {
    id: string;
    name: string;
    company: string;
    email: string;
    status: LeadStatus;
  } | null;
};

export type TaskCreateInput = {
  leadId: string;
  assigneeId?: string;
  title: string;
  notes?: string;
  status?: TaskStatus;
  dueDate?: string;
};

export type TaskUpdateInput = {
  assigneeId?: string;
  title?: string;
  notes?: string;
  status?: TaskStatus;
  dueDate?: string;
};

export type PipelineStage = {
  id: string;
  tenantId: string;
  name: string;
  order: number;
  leads: Lead[];
  _count: {
    leads: number;
  };
};
