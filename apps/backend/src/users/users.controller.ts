import { Body, Controller, Get, Param, Patch, Post, Req } from "@nestjs/common";

import { AuthenticatedRequest } from "../auth/auth.types";
import { InviteUserDto } from "./dto/invite-user.dto";
import { UpdateUserRoleDto } from "./dto/update-user-role.dto";
import { UsersService } from "./users.service";

@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll(@Req() request: AuthenticatedRequest) {
    return this.usersService.findAll(request.tenantId);
  }

  @Get("me")
  findMe(@Req() request: AuthenticatedRequest) {
    return this.usersService.findOne(request.auth.sub, request.tenantId);
  }

  @Post("invite")
  invite(@Body() body: InviteUserDto, @Req() request: AuthenticatedRequest) {
    return this.usersService.inviteUser(request.tenantId, request.auth.role, body);
  }

  @Patch(":id/role")
  updateRole(
    @Param("id") id: string,
    @Body() body: UpdateUserRoleDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.usersService.updateRole(id, request.tenantId, request.auth.role, body.role);
  }

  @Get(":id")
  findOne(@Param("id") id: string, @Req() request: AuthenticatedRequest) {
    return this.usersService.findOne(id, request.tenantId);
  }
}
