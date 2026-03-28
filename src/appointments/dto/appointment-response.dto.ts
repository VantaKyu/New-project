import { Appointment, AppointmentStatus } from '@prisma/client';

export class AppointmentResponseDto {
  id: string;
  clinicId: string;
  patientId: string;
  doctorId: string;
  scheduledAt: Date;
  durationMinutes: number;
  status: AppointmentStatus;
  reasonForVisit: string | null;
  notes: string | null;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(appointment: Appointment) {
    this.id = appointment.id;
    this.clinicId = appointment.clinicId;
    this.patientId = appointment.patientId;
    this.doctorId = appointment.doctorId;
    this.scheduledAt = appointment.scheduledAt;
    this.durationMinutes = appointment.durationMinutes;
    this.status = appointment.status;
    this.reasonForVisit = appointment.reasonForVisit;
    this.notes = appointment.notes;
    this.createdBy = appointment.createdBy;
    this.createdAt = appointment.createdAt;
    this.updatedAt = appointment.updatedAt;
  }
}
