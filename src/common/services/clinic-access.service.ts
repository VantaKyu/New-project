import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

type ClinicScopedModel =
  | 'user'
  | 'patient'
  | 'appointment'
  | 'consultation'
  | 'subscription'
  | 'payment'
  | 'auditLog'
  | 'patientFile';

@Injectable()
export class ClinicAccessService {
  constructor(private readonly prisma: PrismaService) {}

  async findClinicScopedOrThrow<T = unknown>(
    model: ClinicScopedModel,
    clinicId: string,
    id: string,
    args: Record<string, unknown> = {},
  ): Promise<T> {
    const delegate = this.prisma[model] as {
      findFirst(params: Record<string, unknown>): Promise<T | null>;
    };

    const record = await delegate.findFirst({
      ...args,
      where: {
        ...(args.where as Record<string, unknown> | undefined),
        id,
        clinicId,
      },
    });

    if (!record) {
      throw new NotFoundException(`${model} not found.`);
    }

    return record;
  }

  async assertDoctorInClinic(clinicId: string, doctorId: string) {
    const doctor = await this.prisma.user.findFirst({
      where: {
        id: doctorId,
        clinicId,
        role: UserRole.DOCTOR,
      },
    });

    if (!doctor) {
      throw new ForbiddenException('Doctor does not belong to this clinic.');
    }

    return doctor;
  }

  async assertPatientInClinic(clinicId: string, patientId: string) {
    const patient = await this.prisma.patient.findFirst({
      where: {
        id: patientId,
        clinicId,
      },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found.');
    }

    return patient;
  }

  async assertConsultationInClinic(clinicId: string, consultationId: string) {
    return this.findClinicScopedOrThrow('consultation', clinicId, consultationId);
  }
}
