import { IsNotEmpty, IsString, IsInt, IsEmail, IsOptional } from "class-validator";

export class CreateReservationDto {
  @IsNotEmpty()
  @IsString()
  userName!: string;

  @IsOptional()
  @IsEmail()
  userEmail!: string;

  @IsOptional()
  @IsString()
  userPhone!: string;

  @IsNotEmpty()
  @IsInt()
  equipmentId!: number;

  @IsNotEmpty()
  @IsString()
  reservationDate!: string;

  @IsNotEmpty()
  @IsString()
  timeSlot!: string;

  @IsOptional()
  @IsString()
  purpose!: string;
}
