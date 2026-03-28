import { User, UserRole, UserStatus } from '@prisma/client';

export class UserResponseDto {
  id: string;
  clinicId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;

  constructor(user: Omit<User, 'passwordHash' | 'refreshTokenHash'>) {
    this.id = user.id;
    this.clinicId = user.clinicId;
    this.firstName = user.firstName;
    this.lastName = user.lastName;
    this.email = user.email;
    this.role = user.role;
    this.status = user.status;
    this.lastLoginAt = user.lastLoginAt;
    this.createdAt = user.createdAt;
    this.updatedAt = user.updatedAt;
  }
}
