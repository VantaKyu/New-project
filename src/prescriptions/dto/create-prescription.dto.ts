import { IsOptional, IsString, IsUUID } from 'class-validator';

export class CreatePrescriptionDto {
  @IsUUID()
  consultationId!: string;

  @IsString()
  medicineName!: string;

  @IsString()
  dosage!: string;

  @IsString()
  frequency!: string;

  @IsString()
  duration!: string;

  @IsOptional()
  @IsString()
  instructions?: string;
}
