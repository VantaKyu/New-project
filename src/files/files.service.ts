import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { ClinicAccessService } from '../common/services/clinic-access.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePatientFileDto } from './dto/create-patient-file.dto';
import { PatientFileResponseDto } from './dto/patient-file-response.dto';

@Injectable()
export class FilesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
    private readonly clinicAccessService: ClinicAccessService,
  ) {}

  async createMetadata(currentUser: AuthenticatedUser, dto: CreatePatientFileDto, ipAddress?: string) {
    await this.clinicAccessService.assertPatientInClinic(currentUser.clinicId, dto.patientId);

    const file = await this.prisma.patientFile.create({
      data: {
        clinicId: currentUser.clinicId,
        patientId: dto.patientId,
        uploadedBy: currentUser.sub,
        fileName: dto.fileName,
        fileUrl: dto.fileUrl,
        fileType: dto.fileType,
      },
    });

    await this.auditLogsService.log({
      clinicId: currentUser.clinicId,
      userId: currentUser.sub,
      action: 'patient_file.create',
      entityType: 'PatientFile',
      entityId: file.id,
      newValues: file,
      ipAddress,
    });

    return new PatientFileResponseDto(file);
  }

  async findOne(currentUser: AuthenticatedUser, id: string) {
    const file = await this.prisma.patientFile.findFirst({
      where: {
        id,
        clinicId: currentUser.clinicId,
      },
    });

    if (!file) {
      throw new NotFoundException('Patient file not found.');
    }

    return new PatientFileResponseDto(file);
  }
}
