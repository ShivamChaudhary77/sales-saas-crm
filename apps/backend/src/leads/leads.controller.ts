import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from "@nestjs/common";

import { AuthenticatedRequest } from "../auth/auth.types";
import { CreateLeadDto } from "./dto/create-lead.dto";
import { LeadQueryDto } from "./dto/lead-query.dto";
import { UpdateLeadDto } from "./dto/update-lead.dto";
import { LeadsService } from "./leads.service";

@Controller("leads")
export class LeadsController {
  constructor(private readonly leadsService: LeadsService) {}

  @Get()
  findAll(@Req() request: AuthenticatedRequest, @Query() query: LeadQueryDto) {
    return this.leadsService.findAll(request.tenantId, query);
  }

  @Get(":id")
  findOne(@Param("id") id: string, @Req() request: AuthenticatedRequest) {
    return this.leadsService.findOne(id, request.tenantId);
  }

  @Post()
  create(@Body() body: CreateLeadDto, @Req() request: AuthenticatedRequest) {
    return this.leadsService.create(request.tenantId, body);
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() body: UpdateLeadDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.leadsService.update(id, request.tenantId, body);
  }

  @Delete(":id")
  remove(@Param("id") id: string, @Req() request: AuthenticatedRequest) {
    return this.leadsService.remove(id, request.tenantId);
  }
}
