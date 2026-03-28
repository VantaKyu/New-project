import { Injectable } from '@nestjs/common';
import { Prisma, AuditLog } from '@prisma/client';
import { PaginatedResponse } from '../common/dto/paginated-response.interface';
import { buildPaginationMeta, getPagination } from '../common/utils/pagination.util';
import { sanitizeAuditValue } from '../common/utils/audit.util';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogQueryDto } from './dto/audit-log-query.dto';
import { AuditLogResponseDto } from './dto/audit-log-response.dto';

type LogActionInput = {
  clinicId: string;
  userId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  oldValues?: Prisma.InputJsonValue | null;
  newValues?: Prisma.InputJsonValue | null;
  ipAddress?: string | null;
};

@Injectable()
export class AuditLogsService {
  constructor(private readonly prisma: PrismaService) {}

  async log(input: LogActionInput): Promise<AuditLog> {
    return this.prisma.auditLog.create({
      data: {
        clinicId: input.clinicId,
        userId: input.userId ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        oldValues: input.oldValues ? sanitizeAuditValue(input.oldValues) : undefined,
        newValues: input.newValues ? sanitizeAuditValue(input.newValues) : undefined,
        ipAddress: input.ipAddress ?? null,
      },
    });
  }

  async findAll(
    clinicId: string,
    query: AuditLogQueryDto,
  ): Promise<PaginatedResponse<AuditLogResponseDto>> {
    const { page, limit, skip } = getPagination(query);
    const where: Prisma.AuditLogWhereInput = {
      clinicId,
      action: query.action
        ? {
            contains: query.action,
            mode: 'insensitive',
          }
        : undefined,
      entityType: query.entityType
        ? {
            equals: query.entityType,
            mode: 'insensitive',
          }
        : undefined,
      userId: query.userId,
      createdAt:
        query.dateFrom || query.dateTo
          ? {
              gte: query.dateFrom ? new Date(query.dateFrom) : undefined,
              lte: query.dateTo ? new Date(query.dateTo) : undefined,
            }
          : undefined,
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      data: items.map((item) => new AuditLogResponseDto(item)),
      meta: buildPaginationMeta(page, limit, total),
    };
  }
}
