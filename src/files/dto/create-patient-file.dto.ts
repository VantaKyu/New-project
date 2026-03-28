import { IsString, IsUUID, IsUrl } from 'class-validator';

export class CreatePatientFileDto {
  @IsUUID()
  patientId!: string;

  @IsString()
  fileName!: string;

  @IsUrl({
    require_protocol: true,
  })
  fileUrl!: string;

  @IsString()
  fileType!: string;
}
