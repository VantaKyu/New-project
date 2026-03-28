import { Clinic, ClinicStatus } from '@prisma/client';

export class ClinicResponseDto {
  id: string;
  name: string;
  slug: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  status: ClinicStatus;
  createdAt: Date;
  updatedAt: Date;

  constructor(clinic: Clinic) {
    this.id = clinic.id;
    this.name = clinic.name;
    this.slug = clinic.slug;
    this.address = clinic.address;
    this.phone = clinic.phone;
    this.email = clinic.email;
    this.status = clinic.status;
    this.createdAt = clinic.createdAt;
    this.updatedAt = clinic.updatedAt;
  }
}
