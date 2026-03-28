import { Prescription } from '@prisma/client';

export class PrescriptionResponseDto {
  id: string;
  consultationId: string;
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string | null;
  createdAt: Date;

  constructor(prescription: Prescription) {
    this.id = prescription.id;
    this.consultationId = prescription.consultationId;
    this.medicineName = prescription.medicineName;
    this.dosage = prescription.dosage;
    this.frequency = prescription.frequency;
    this.duration = prescription.duration;
    this.instructions = prescription.instructions;
    this.createdAt = prescription.createdAt;
  }
}
