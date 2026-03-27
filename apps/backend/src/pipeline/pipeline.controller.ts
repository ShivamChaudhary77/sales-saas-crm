import { Body, Controller, Get, Patch, Post, Req } from "@nestjs/common";

import { AuthenticatedRequest } from "../auth/auth.types";
import { MoveLeadDto } from "./dto/move-lead.dto";
import { PipelineService } from "./pipeline.service";

@Controller("pipeline")
export class PipelineController {
  constructor(private readonly pipelineService: PipelineService) {}

  @Get()
  findAll(@Req() request: AuthenticatedRequest) {
    return this.pipelineService.findAll(request.tenantId);
  }

  @Post()
  create(
    @Body()
    body: {
      name: string;
      order: number;
    },
    @Req() request: AuthenticatedRequest,
  ) {
    return this.pipelineService.create(request.tenantId, body);
  }

  @Patch("move")
  moveLead(@Body() body: MoveLeadDto, @Req() request: AuthenticatedRequest) {
    return this.pipelineService.moveLead(request.tenantId, body.leadId, body.stageId);
  }
}
