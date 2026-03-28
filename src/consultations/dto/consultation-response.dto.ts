import { Consultation } from '@prisma/client';

export class ConsultationResponseDto {
  id: string;
  clinicId: string;
  appointmentId: string | null;
  patientId: string;
  doctorId: string;
  chiefComplaint: string | null;
  subjectiveNotes: string | null;
  objectiveNotes: string | null;
  assessment: string | null;
  plan: string | null;
  followUpDate: Date | null;
  createdAt: Date;
  updatedAt: Date;

  constructor(consultation: Consultation) {
    this.id = consultation.id;
    this.clinicId = consultation.clinicId;
    this.appointmentId = consultation.appointmentId;
    this.patientId = consultation.patientId;
    this.doctorId = consultation.doctorId;
    this.chiefComplaint = consultation.chiefComplaint;
    this.subjectiveNotes = consultation.subjectiveNotes;
    this.objectiveNotes = consultation.objectiveNotes;
    this.assessment = consultation.assessment;
    this.plan = consultation.plan;
    this.followUpDate = consultation.followUpDate;
    this.createdAt = consultation.createdAt;
    this.updatedAt = consultation.updatedAt;
  }
}
