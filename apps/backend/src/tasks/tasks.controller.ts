import { Body, Controller, Get, Param, Patch, Post, Query, Req } from "@nestjs/common";

import { AuthenticatedRequest } from "../auth/auth.types";
import { CreateTaskDto } from "./dto/create-task.dto";
import { TaskQueryDto } from "./dto/task-query.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";
import { TasksService } from "./tasks.service";

@Controller("tasks")
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  findAll(@Req() request: AuthenticatedRequest, @Query() query: TaskQueryDto) {
    return this.tasksService.findAll(request.tenantId, query);
  }

  @Post()
  create(@Body() body: CreateTaskDto, @Req() request: AuthenticatedRequest) {
    return this.tasksService.create(request.tenantId, body);
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() body: UpdateTaskDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.tasksService.update(id, request.tenantId, body);
  }
}
