import { IsEmail, IsIn, IsString, MinLength } from "class-validator";

import { userRoles } from "../user-roles";

export class InviteUserDto {
  @IsString()
  name!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @IsIn(userRoles)
  role!: "admin" | "counselor";
}
