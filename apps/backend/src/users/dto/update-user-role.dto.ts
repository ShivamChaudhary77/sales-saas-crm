import { IsIn, IsString } from "class-validator";

import { userRoles } from "../user-roles";

export class UpdateUserRoleDto {
  @IsString()
  @IsIn(userRoles)
  role!: "admin" | "counselor";
}
