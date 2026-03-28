import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';
import { PrescriptionResponseDto } from './dto/prescription-response.dto';
import { UpdatePrescriptionDto } from './dto/update-prescription.dto';

@Injectable()
export class PrescriptionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async create(currentUser: AuthenticatedUser, dto: CreatePrescriptionDto, ipAddress?: string) {
    const consultation = await this.prisma.consultation.findFirst({
      where: {
        id: dto.consultationId,
        clinicId: currentUser.clinicId,
      },
    });

    if (!consultation) {
      throw new NotFoundException('Consultation not found.');
    }

    if (currentUser.role === UserRole.DOCTOR && consultation.doctorId !== currentUser.sub) {
      throw new ForbiddenException('Doctors can only prescribe for their own consultations.');
    }

    const prescription = await this.prisma.prescription.create({
      data: {
        consultationId: dto.consultationId,
        medicineName: dto.medicineName,
        dosage: dto.dosage,
        frequency: dto.frequency,
        duration: dto.duration,
        instructions: dto.instructions,
      },
    });

    await this.auditLogsService.log({
      clinicId: currentUser.clinicId,
      userId: currentUser.sub,
      action: 'prescription.create',
      entityType: 'Prescription',
      entityId: prescription.id,
      newValues: prescription,
      ipAddress,
    });

    return new PrescriptionResponseDto(prescription);
  }

  async findOne(currentUser: AuthenticatedUser, id: string) {
    const prescription = await this.prisma.prescription.findFirst({
      where: {
        id,
        consultation: {
          clinicId: currentUser.clinicId,
        },
      },
      include: {
        consultation: true,
      },
    });

    if (!prescription) {
      throw new NotFoundException('Prescription not found.');
    }

    if (currentUser.role === UserRole.DOCTOR && prescription.consultation.doctorId !== currentUser.sub) {
      throw new ForbiddenException('Doctors can only view prescriptions for their consultations.');
    }

    return new PrescriptionResponseDto(prescription);
  }

  async update(currentUser: AuthenticatedUser, id: string, dto: UpdatePrescriptionDto, ipAddress?: string) {
    const existing = await this.prisma.prescription.findFirst({
      where: {
        id,
        consultation: {
          clinicId: currentUser.clinicId,
        },
      },
      include: {
        consultation: true,
      },
    });

    if (!existing) {
      throw new NotFoundException('Prescription not found.');
    }

    if (currentUser.role === UserRole.DOCTOR && existing.consultation.doctorId !== currentUser.sub) {
      throw new ForbiddenException('Doctors can only update prescriptions for their consultations.');
    }

    const updated = await this.prisma.prescription.update({
      where: { id: existing.id },
      data: {
        medicineName: dto.medicineName,
        dosage: dto.dosage,
        frequency: dto.frequency,
        duration: dto.duration,
        instructions: dto.instructions,
      },
    });

    await this.auditLogsService.log({
      clinicId: currentUser.clinicId,
      userId: currentUser.sub,
      action: 'prescription.update',
      entityType: 'Prescription',
      entityId: updated.id,
      oldValues: existing,
      newValues: updated,
      ipAddress,
    });

    return new PrescriptionResponseDto(updated);
  }
}
