import { Controller, Get, Req } from "@nestjs/common";

import { AuthenticatedRequest } from "../auth/auth.types";
import { TenantsService } from "./tenants.service";

@Controller("tenants")
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Get()
  findCurrent(@Req() request: AuthenticatedRequest) {
    return this.tenantsService.findCurrent(request.tenantId);
  }

  @Get("current")
  findCurrentExplicit(@Req() request: AuthenticatedRequest) {
    return this.tenantsService.findCurrent(request.tenantId);
  }
}
