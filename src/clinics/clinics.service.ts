import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { UpdateClinicDto } from './dto/update-clinic.dto';
import { ClinicResponseDto } from './dto/clinic-response.dto';

@Injectable()
export class ClinicsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async getMe(clinicId: string) {
    const clinic = await this.prisma.clinic.findUnique({ where: { id: clinicId } });

    if (!clinic) {
      throw new NotFoundException('Clinic not found.');
    }

    return new ClinicResponseDto(clinic);
  }

  async updateMe(clinicId: string, userId: string, dto: UpdateClinicDto, ipAddress?: string) {
    const existing = await this.prisma.clinic.findUnique({ where: { id: clinicId } });

    if (!existing) {
      throw new NotFoundException('Clinic not found.');
    }

    const updated = await this.prisma.clinic.update({
      where: { id: clinicId },
      data: {
        name: dto.name,
        address: dto.address,
        phone: dto.phone,
        email: dto.email?.toLowerCase(),
      },
    });

    await this.auditLogsService.log({
      clinicId,
      userId,
      action: 'clinic.update',
      entityType: 'Clinic',
      entityId: clinicId,
      oldValues: existing,
      newValues: updated,
      ipAddress,
    });

    return new ClinicResponseDto(updated);
  }
}
