import { Patient, PatientSex } from '@prisma/client';

export class PatientResponseDto {
  id: string;
  clinicId: string;
  firstName: string;
  lastName: string;
  middleName: string | null;
  dateOfBirth: Date | null;
  sex: PatientSex;
  phone: string | null;
  email: string | null;
  address: string | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;

  constructor(patient: Patient) {
    this.id = patient.id;
    this.clinicId = patient.clinicId;
    this.firstName = patient.firstName;
    this.lastName = patient.lastName;
    this.middleName = patient.middleName;
    this.dateOfBirth = patient.dateOfBirth;
    this.sex = patient.sex;
    this.phone = patient.phone;
    this.email = patient.email;
    this.address = patient.address;
    this.emergencyContactName = patient.emergencyContactName;
    this.emergencyContactPhone = patient.emergencyContactPhone;
    this.notes = patient.notes;
    this.createdAt = patient.createdAt;
    this.updatedAt = patient.updatedAt;
  }
}
