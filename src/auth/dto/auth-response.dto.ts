import { ClinicResponseDto } from '../../clinics/dto/clinic-response.dto';
import { UserResponseDto } from '../../users/dto/user-response.dto';

export class AuthResponseDto {
  accessToken: string;
  refreshToken: string;
  user: UserResponseDto;
  clinic?: ClinicResponseDto;

  constructor(input: {
    accessToken: string;
    refreshToken: string;
    user: UserResponseDto;
    clinic?: ClinicResponseDto;
  }) {
    this.accessToken = input.accessToken;
    this.refreshToken = input.refreshToken;
    this.user = input.user;
    this.clinic = input.clinic;
  }
}
