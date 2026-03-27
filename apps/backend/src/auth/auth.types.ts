import type { Request } from "express";

export type JwtPayload = {
  sub: string;
  email: string;
  role: string;
  tenantId: string;
  tenant_id: string;
  firstName: string;
  lastName: string;
  tenantName: string;
  iat?: number;
  exp?: number;
};

export type AuthenticatedRequest = Request & {
  auth: JwtPayload;
  tenantId: string;
};
