import { PatientSex } from '@prisma/client';
import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsISO8601,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreatePublicBookingDto {
  /** ISO start instant of the chosen slot, exactly as returned by the availability endpoint. */
  @IsISO8601()
  slotStartsAt!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(80)
  firstName!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(80)
  lastName!: string;

  @IsEmail()
  @MaxLength(160)
  email!: string;

  @IsString()
  @MinLength(7)
  @MaxLength(32)
  mobileNumber!: string;

  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @IsOptional()
  @IsEnum(PatientSex)
  sex?: PatientSex;

  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  reasonForVisit!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}
