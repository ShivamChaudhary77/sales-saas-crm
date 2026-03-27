import { IsIn, IsOptional, IsString } from "class-validator";

import { leadStatuses } from "../lead-statuses";

export class LeadQueryDto {
  @IsOptional()
  @IsIn(leadStatuses)
  status?: "NEW" | "QUALIFIED" | "PROPOSAL" | "WON" | "LOST";

  @IsOptional()
  @IsString()
  ownerId?: string;
}
