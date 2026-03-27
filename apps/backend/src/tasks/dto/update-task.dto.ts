import { IsDateString, IsIn, IsOptional, IsString } from "class-validator";

import { taskStatuses } from "../task-statuses";

export class UpdateTaskDto {
  @IsOptional()
  @IsString()
  assigneeId?: string;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsIn(taskStatuses)
  status?: "TODO" | "IN_PROGRESS" | "DONE";

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}
