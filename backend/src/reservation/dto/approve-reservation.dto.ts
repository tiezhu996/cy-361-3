import { IsNotEmpty, IsString } from "class-validator";

export class ApproveReservationDto {
  @IsNotEmpty()
  @IsString()
  status!: "approved" | "rejected";

  @IsNotEmpty()
  @IsString()
  approver!: string;
}
