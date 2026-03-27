import { IsDateString, IsIn, IsOptional, IsString } from "class-validator";

import { taskStatuses } from "../task-statuses";

export class CreateTaskDto {
  @IsString()
  leadId!: string;

  @IsOptional()
  @IsString()
  assigneeId?: string;

  @IsString()
  title!: string;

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
