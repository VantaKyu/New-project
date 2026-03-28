import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PatientSex, Prisma, UserRole } from '@prisma/client';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { PaginatedResponse } from '../common/dto/paginated-response.interface';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { buildPaginationMeta, getPagination } from '../common/utils/pagination.util';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { PatientQueryDto } from './dto/patient-query.dto';
import { PatientResponseDto } from './dto/patient-response.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';

@Injectable()
export class PatientsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async findAll(
    currentUser: AuthenticatedUser,
    query: PatientQueryDto,
  ): Promise<PaginatedResponse<PatientResponseDto>> {
    const { page, limit, skip } = getPagination(query);
    const where: Prisma.PatientWhereInput = {
      clinicId: currentUser.clinicId,
      sex: query.sex,
      ...(query.search
        ? {
            OR: [
              {
                firstName: {
                  contains: query.search,
                  mode: 'insensitive',
                },
              },
              {
                lastName: {
                  contains: query.search,
                  mode: 'insensitive',
                },
              },
              {
                phone: {
                  contains: query.search,
                },
              },
            ],
          }
        : {}),
    };

    const [patients, total] = await this.prisma.$transaction([
      this.prisma.patient.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
      }),
      this.prisma.patient.count({ where }),
    ]);

    return {
      data: patients.map((patient) => new PatientResponseDto(patient)),
      meta: buildPaginationMeta(page, limit, total),
    };
  }

  async create(currentUser: AuthenticatedUser, dto: CreatePatientDto, ipAddress?: string) {
    this.assertCanMutate(currentUser.role);

    const patient = await this.prisma.patient.create({
      data: {
        clinicId: currentUser.clinicId,
        firstName: dto.firstName,
        lastName: dto.lastName,
        middleName: dto.middleName,
        dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : undefined,
        sex: dto.sex ?? PatientSex.UNKNOWN,
        phone: dto.phone,
        email: dto.email?.toLowerCase(),
        address: dto.address,
        emergencyContactName: dto.emergencyContactName,
        emergencyContactPhone: dto.emergencyContactPhone,
        notes: dto.notes,
      },
    });

    await this.auditLogsService.log({
      clinicId: currentUser.clinicId,
      userId: currentUser.sub,
      action: 'patient.create',
      entityType: 'Patient',
      entityId: patient.id,
      newValues: patient,
      ipAddress,
    });

    return new PatientResponseDto(patient);
  }

  async findOne(currentUser: AuthenticatedUser, id: string) {
    const patient = await this.prisma.patient.findFirst({
      where: {
        id,
        clinicId: currentUser.clinicId,
      },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found.');
    }

    return new PatientResponseDto(patient);
  }

  async update(currentUser: AuthenticatedUser, id: string, dto: UpdatePatientDto, ipAddress?: string) {
    this.assertCanMutate(currentUser.role);

    const existing = await this.prisma.patient.findFirst({
      where: {
        id,
        clinicId: currentUser.clinicId,
      },
    });

    if (!existing) {
      throw new NotFoundException('Patient not found.');
    }

    const updated = await this.prisma.patient.update({
      where: { id: existing.id },
      data: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        middleName: dto.middleName,
        dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : undefined,
        sex: dto.sex,
        phone: dto.phone,
        email: dto.email?.toLowerCase(),
        address: dto.address,
        emergencyContactName: dto.emergencyContactName,
        emergencyContactPhone: dto.emergencyContactPhone,
        notes: dto.notes,
      },
    });

    await this.auditLogsService.log({
      clinicId: currentUser.clinicId,
      userId: currentUser.sub,
      action: 'patient.update',
      entityType: 'Patient',
      entityId: updated.id,
      oldValues: existing,
      newValues: updated,
      ipAddress,
    });

    return new PatientResponseDto(updated);
  }

  private assertCanMutate(role: UserRole) {
    if (!([UserRole.OWNER, UserRole.ADMIN, UserRole.STAFF] as UserRole[]).includes(role)) {
      throw new ForbiddenException('You do not have permission to modify patient records.');
    }
  }
}
