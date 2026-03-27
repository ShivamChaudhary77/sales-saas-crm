export const userRoles = ["admin", "counselor"] as const;

export type UserRole = (typeof userRoles)[number];
