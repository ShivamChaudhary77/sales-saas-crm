import { IsEmail, IsIn, IsNumber, IsOptional, IsString, Min } from "class-validator";

import { leadStatuses } from "../lead-statuses";

export class UpdateLeadDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  company?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  ownerId?: string;

  @IsOptional()
  @IsString()
  stageId?: string;

  @IsOptional()
  @IsIn(leadStatuses)
  status?: "NEW" | "QUALIFIED" | "PROPOSAL" | "WON" | "LOST";

  @IsOptional()
  @IsNumber()
  @Min(0)
  value?: number;
}
