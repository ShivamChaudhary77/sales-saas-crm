import { IsIn, IsOptional, IsString } from "class-validator";

import { taskStatuses } from "../task-statuses";

export class TaskQueryDto {
  @IsOptional()
  @IsIn(taskStatuses)
  status?: "TODO" | "IN_PROGRESS" | "DONE";

  @IsOptional()
  @IsString()
  assigneeId?: string;

  @IsOptional()
  @IsString()
  leadId?: string;
}
