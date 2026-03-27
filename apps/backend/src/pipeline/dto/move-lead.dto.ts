import { IsString } from "class-validator";

export class MoveLeadDto {
  @IsString()
  leadId!: string;

  @IsString()
  stageId!: string;
}
