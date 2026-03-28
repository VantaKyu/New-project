import { IsDateString, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateConsultationDto {
  @IsOptional()
  @IsUUID()
  appointmentId?: string;

  @IsUUID()
  patientId!: string;

  @IsUUID()
  doctorId!: string;

  @IsOptional()
  @IsString()
  chiefComplaint?: string;

  @IsOptional()
  @IsString()
  subjectiveNotes?: string;

  @IsOptional()
  @IsString()
  objectiveNotes?: string;

  @IsOptional()
  @IsString()
  assessment?: string;

  @IsOptional()
  @IsString()
  plan?: string;

  @IsOptional()
  @IsDateString()
  followUpDate?: string;
}
