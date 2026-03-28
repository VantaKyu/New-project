import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { AppointmentStatus, Prisma, UserRole } from '@prisma/client';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { PaginatedResponse } from '../common/dto/paginated-response.interface';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { ClinicAccessService } from '../common/services/clinic-access.service';
import { assertValidAppointmentTransition } from '../common/utils/appointment-status.util';
import { buildPaginationMeta, getPagination } from '../common/utils/pagination.util';
import { PrismaService } from '../prisma/prisma.service';
import { AppointmentQueryDto } from './dto/appointment-query.dto';
import { AppointmentResponseDto } from './dto/appointment-response.dto';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { UpdateAppointmentStatusDto } from './dto/update-appointment-status.dto';

@Injectable()
export class AppointmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
    private readonly clinicAccessService: ClinicAccessService,
  ) {}

  async findAll(
    currentUser: AuthenticatedUser,
    query: AppointmentQueryDto,
  ): Promise<PaginatedResponse<AppointmentResponseDto>> {
    const { page, limit, skip } = getPagination(query);
    const where: Prisma.AppointmentWhereInput = {
      clinicId: currentUser.clinicId,
      status: query.status,
      doctorId: currentUser.role === UserRole.DOCTOR ? currentUser.sub : query.doctorId,
      patientId: query.patientId,
      scheduledAt:
        query.dateFrom || query.dateTo
          ? {
              gte: query.dateFrom ? new Date(query.dateFrom) : undefined,
              lte: query.dateTo ? new Date(query.dateTo) : undefined,
            }
          : undefined,
    };

    const [appointments, total] = await this.prisma.$transaction([
      this.prisma.appointment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { scheduledAt: 'asc' },
      }),
      this.prisma.appointment.count({ where }),
    ]);

    return {
      data: appointments.map((appointment) => new AppointmentResponseDto(appointment)),
      meta: buildPaginationMeta(page, limit, total),
    };
  }

  async create(currentUser: AuthenticatedUser, dto: CreateAppointmentDto, ipAddress?: string) {
    this.assertCanSchedule(currentUser.role);
    await this.clinicAccessService.assertPatientInClinic(currentUser.clinicId, dto.patientId);
    await this.clinicAccessService.assertDoctorInClinic(currentUser.clinicId, dto.doctorId);

    const appointment = await this.prisma.appointment.create({
      data: {
        clinicId: currentUser.clinicId,
        patientId: dto.patientId,
        doctorId: dto.doctorId,
        scheduledAt: new Date(dto.scheduledAt),
        durationMinutes: dto.durationMinutes,
        status: dto.status ?? AppointmentStatus.SCHEDULED,
        reasonForVisit: dto.reasonForVisit,
        notes: dto.notes,
        createdBy: currentUser.sub,
      },
    });

    await this.auditLogsService.log({
      clinicId: currentUser.clinicId,
      userId: currentUser.sub,
      action: 'appointment.create',
      entityType: 'Appointment',
      entityId: appointment.id,
      newValues: appointment,
      ipAddress,
    });

    return new AppointmentResponseDto(appointment);
  }

  async findOne(currentUser: AuthenticatedUser, id: string) {
    const appointment = await this.prisma.appointment.findFirst({
      where: {
        id,
        clinicId: currentUser.clinicId,
      },
    });

    if (!appointment) {
      throw new NotFoundException('Appointment not found.');
    }

    if (currentUser.role === UserRole.DOCTOR && appointment.doctorId !== currentUser.sub) {
      throw new ForbiddenException('Doctors can only view their own appointments.');
    }

    return new AppointmentResponseDto(appointment);
  }

  async update(currentUser: AuthenticatedUser, id: string, dto: UpdateAppointmentDto, ipAddress?: string) {
    const existing = await this.prisma.appointment.findFirst({
      where: {
        id,
        clinicId: currentUser.clinicId,
      },
    });

    if (!existing) {
      throw new NotFoundException('Appointment not found.');
    }

    if (currentUser.role === UserRole.DOCTOR) {
      if (existing.doctorId !== currentUser.sub) {
        throw new ForbiddenException('Doctors can only modify their own appointments.');
      }

      const forbiddenFields = ['patientId', 'doctorId', 'scheduledAt', 'durationMinutes', 'reasonForVisit'];
      const attemptedInvalidMutation = forbiddenFields.some(
        (field) => dto[field as keyof UpdateAppointmentDto] !== undefined,
      );

      if (attemptedInvalidMutation) {
        throw new ForbiddenException('Doctors can only update appointment notes.');
      }
    } else {
      this.assertCanSchedule(currentUser.role);
      if (dto.patientId) {
        await this.clinicAccessService.assertPatientInClinic(currentUser.clinicId, dto.patientId);
      }
      if (dto.doctorId) {
        await this.clinicAccessService.assertDoctorInClinic(currentUser.clinicId, dto.doctorId);
      }
      if (dto.status) {
        assertValidAppointmentTransition(existing.status, dto.status);
      }
    }

    const updated = await this.prisma.appointment.update({
      where: { id: existing.id },
      data: {
        patientId: dto.patientId,
        doctorId: dto.doctorId,
        scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : undefined,
        durationMinutes: dto.durationMinutes,
        status: dto.status,
        reasonForVisit: dto.reasonForVisit,
        notes: dto.notes,
      },
    });

    await this.auditLogsService.log({
      clinicId: currentUser.clinicId,
      userId: currentUser.sub,
      action: 'appointment.update',
      entityType: 'Appointment',
      entityId: updated.id,
      oldValues: existing,
      newValues: updated,
      ipAddress,
    });

    return new AppointmentResponseDto(updated);
  }

  async updateStatus(
    currentUser: AuthenticatedUser,
    id: string,
    dto: UpdateAppointmentStatusDto,
    ipAddress?: string,
  ) {
    const existing = await this.prisma.appointment.findFirst({
      where: {
        id,
        clinicId: currentUser.clinicId,
      },
    });

    if (!existing) {
      throw new NotFoundException('Appointment not found.');
    }

    if (
      currentUser.role === UserRole.DOCTOR &&
      existing.doctorId !== currentUser.sub
    ) {
      throw new ForbiddenException('Doctors can only update their own appointment statuses.');
    }

    if (
      !([UserRole.OWNER, UserRole.ADMIN, UserRole.STAFF, UserRole.DOCTOR] as UserRole[]).includes(
        currentUser.role,
      )
    ) {
      throw new ForbiddenException('You do not have permission to update appointment statuses.');
    }

    assertValidAppointmentTransition(existing.status, dto.status);

    const updated = await this.prisma.appointment.update({
      where: { id: existing.id },
      data: {
        status: dto.status,
      },
    });

    await this.auditLogsService.log({
      clinicId: currentUser.clinicId,
      userId: currentUser.sub,
      action: 'appointment.status.update',
      entityType: 'Appointment',
      entityId: updated.id,
      oldValues: { status: existing.status },
      newValues: { status: updated.status },
      ipAddress,
    });

    return new AppointmentResponseDto(updated);
  }

  private assertCanSchedule(role: UserRole) {
    if (!([UserRole.OWNER, UserRole.ADMIN, UserRole.STAFF] as UserRole[]).includes(role)) {
      throw new ForbiddenException('You do not have permission to manage appointments.');
    }
  }
}
