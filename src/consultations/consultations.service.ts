import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { ClinicAccessService } from '../common/services/clinic-access.service';
import { PrismaService } from '../prisma/prisma.service';
import { ConsultationResponseDto } from './dto/consultation-response.dto';
import { CreateConsultationDto } from './dto/create-consultation.dto';
import { UpdateConsultationDto } from './dto/update-consultation.dto';

@Injectable()
export class ConsultationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
    private readonly clinicAccessService: ClinicAccessService,
  ) {}

  async create(currentUser: AuthenticatedUser, dto: CreateConsultationDto, ipAddress?: string) {
    await this.clinicAccessService.assertPatientInClinic(currentUser.clinicId, dto.patientId);
    await this.clinicAccessService.assertDoctorInClinic(currentUser.clinicId, dto.doctorId);

    if (currentUser.role === UserRole.DOCTOR && dto.doctorId !== currentUser.sub) {
      throw new ForbiddenException('Doctors can only create consultations for themselves.');
    }

    if (dto.appointmentId) {
      const appointment = await this.prisma.appointment.findFirst({
        where: {
          id: dto.appointmentId,
          clinicId: currentUser.clinicId,
        },
      });

      if (!appointment) {
        throw new NotFoundException('Appointment not found.');
      }

      if (appointment.patientId !== dto.patientId || appointment.doctorId !== dto.doctorId) {
        throw new ForbiddenException('Consultation must match the appointment patient and doctor.');
      }

      const existingConsultation = await this.prisma.consultation.findUnique({
        where: {
          appointmentId: dto.appointmentId,
        },
        select: { id: true },
      });

      if (existingConsultation) {
        throw new ForbiddenException('This appointment already has a consultation.');
      }
    }

    const consultation = await this.prisma.consultation.create({
      data: {
        clinicId: currentUser.clinicId,
        appointmentId: dto.appointmentId,
        patientId: dto.patientId,
        doctorId: dto.doctorId,
        chiefComplaint: dto.chiefComplaint,
        subjectiveNotes: dto.subjectiveNotes,
        objectiveNotes: dto.objectiveNotes,
        assessment: dto.assessment,
        plan: dto.plan,
        followUpDate: dto.followUpDate ? new Date(dto.followUpDate) : undefined,
      },
    });

    await this.auditLogsService.log({
      clinicId: currentUser.clinicId,
      userId: currentUser.sub,
      action: 'consultation.create',
      entityType: 'Consultation',
      entityId: consultation.id,
      newValues: consultation,
      ipAddress,
    });

    return new ConsultationResponseDto(consultation);
  }

  async findOne(currentUser: AuthenticatedUser, id: string) {
    const consultation = await this.prisma.consultation.findFirst({
      where: {
        id,
        clinicId: currentUser.clinicId,
      },
    });

    if (!consultation) {
      throw new NotFoundException('Consultation not found.');
    }

    if (currentUser.role === UserRole.DOCTOR && consultation.doctorId !== currentUser.sub) {
      throw new ForbiddenException('Doctors can only view their own consultations.');
    }

    return new ConsultationResponseDto(consultation);
  }

  async update(currentUser: AuthenticatedUser, id: string, dto: UpdateConsultationDto, ipAddress?: string) {
    const existing = await this.prisma.consultation.findFirst({
      where: {
        id,
        clinicId: currentUser.clinicId,
      },
    });

    if (!existing) {
      throw new NotFoundException('Consultation not found.');
    }

    if (currentUser.role === UserRole.DOCTOR) {
      if (existing.doctorId !== currentUser.sub) {
        throw new ForbiddenException('Doctors can only update their own consultations.');
      }

      if (dto.doctorId || dto.patientId || dto.appointmentId) {
        throw new ForbiddenException('Doctors cannot reassign consultation ownership.');
      }
    }

    if (dto.doctorId) {
      await this.clinicAccessService.assertDoctorInClinic(currentUser.clinicId, dto.doctorId);
    }

    if (dto.patientId) {
      await this.clinicAccessService.assertPatientInClinic(currentUser.clinicId, dto.patientId);
    }

    if (dto.appointmentId) {
      const appointment = await this.prisma.appointment.findFirst({
        where: {
          id: dto.appointmentId,
          clinicId: currentUser.clinicId,
        },
      });

      if (!appointment) {
        throw new NotFoundException('Appointment not found.');
      }

      const appointmentConsultation = await this.prisma.consultation.findFirst({
        where: {
          appointmentId: dto.appointmentId,
          NOT: {
            id: existing.id,
          },
        },
        select: {
          id: true,
        },
      });

      if (appointmentConsultation) {
        throw new ForbiddenException('This appointment already has a consultation.');
      }

      const targetPatientId = dto.patientId ?? existing.patientId;
      const targetDoctorId = dto.doctorId ?? existing.doctorId;

      if (appointment.patientId !== targetPatientId || appointment.doctorId !== targetDoctorId) {
        throw new ForbiddenException('Consultation must match the appointment patient and doctor.');
      }
    }

    const updated = await this.prisma.consultation.update({
      where: { id: existing.id },
      data: {
        appointmentId: dto.appointmentId,
        patientId: dto.patientId,
        doctorId: dto.doctorId,
        chiefComplaint: dto.chiefComplaint,
        subjectiveNotes: dto.subjectiveNotes,
        objectiveNotes: dto.objectiveNotes,
        assessment: dto.assessment,
        plan: dto.plan,
        followUpDate: dto.followUpDate ? new Date(dto.followUpDate) : undefined,
      },
    });

    await this.auditLogsService.log({
      clinicId: currentUser.clinicId,
      userId: currentUser.sub,
      action: 'consultation.update',
      entityType: 'Consultation',
      entityId: updated.id,
      oldValues: existing,
      newValues: updated,
      ipAddress,
    });

    return new ConsultationResponseDto(updated);
  }
}
