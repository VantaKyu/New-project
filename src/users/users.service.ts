import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, UserRole, UserStatus } from '@prisma/client';
import * as argon2 from 'argon2';
import { PaginatedResponse } from '../common/dto/paginated-response.interface';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { buildPaginationMeta, getPagination } from '../common/utils/pagination.util';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserQueryDto } from './dto/user-query.dto';
import { UserResponseDto } from './dto/user-response.dto';

const userSelect = {
  id: true,
  clinicId: true,
  firstName: true,
  lastName: true,
  email: true,
  role: true,
  status: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async findAll(
    currentUser: AuthenticatedUser,
    query: UserQueryDto,
  ): Promise<PaginatedResponse<UserResponseDto>> {
    const { page, limit, skip } = getPagination(query);

    const where: Prisma.UserWhereInput = {
      clinicId: currentUser.clinicId,
      role: query.role,
      status: query.status,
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
                email: {
                  contains: query.search,
                  mode: 'insensitive',
                },
              },
            ],
          }
        : {}),
    };

    const [users, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        select: userSelect,
        skip,
        take: limit,
        orderBy: [{ role: 'asc' }, { createdAt: 'desc' }],
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data: users.map((user) => new UserResponseDto(user)),
      meta: buildPaginationMeta(page, limit, total),
    };
  }

  async create(currentUser: AuthenticatedUser, dto: CreateUserDto, ipAddress?: string) {
    this.assertCanCreateRole(currentUser.role, dto.role);

    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
      select: { id: true },
    });

    if (existing) {
      throw new BadRequestException('Email is already in use.');
    }

    const passwordHash = await argon2.hash(dto.password);
    const created = await this.prisma.user.create({
      data: {
        clinicId: currentUser.clinicId,
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email.toLowerCase(),
        passwordHash,
        role: dto.role,
        status: dto.status ?? UserStatus.ACTIVE,
      },
      select: userSelect,
    });

    await this.auditLogsService.log({
      clinicId: currentUser.clinicId,
      userId: currentUser.sub,
      action: 'user.create',
      entityType: 'User',
      entityId: created.id,
      newValues: created,
      ipAddress,
    });

    return new UserResponseDto(created);
  }

  async findOne(currentUser: AuthenticatedUser, id: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        id,
        clinicId: currentUser.clinicId,
      },
      select: userSelect,
    });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    if (user.role === UserRole.OWNER && currentUser.role !== UserRole.OWNER) {
      throw new ForbiddenException('Only owners can access owner accounts.');
    }

    return new UserResponseDto(user);
  }

  async update(currentUser: AuthenticatedUser, id: string, dto: UpdateUserDto, ipAddress?: string) {
    const existing = await this.prisma.user.findFirst({
      where: {
        id,
        clinicId: currentUser.clinicId,
      },
    });

    if (!existing) {
      throw new NotFoundException('User not found.');
    }

    this.assertCanManageTarget(currentUser, existing.role, dto.role);

    if (dto.email && dto.email.toLowerCase() !== existing.email) {
      const emailInUse = await this.prisma.user.findUnique({
        where: { email: dto.email.toLowerCase() },
        select: { id: true },
      });

      if (emailInUse) {
        throw new BadRequestException('Email is already in use.');
      }
    }

    const updateData: Prisma.UserUpdateInput = {
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email?.toLowerCase(),
      role: dto.role,
      status: dto.status,
    };

    if (dto.password) {
      updateData.passwordHash = await argon2.hash(dto.password);
    }

    const updated = await this.prisma.user.update({
      where: { id: existing.id },
      data: updateData,
      select: userSelect,
    });

    await this.auditLogsService.log({
      clinicId: currentUser.clinicId,
      userId: currentUser.sub,
      action: 'user.update',
      entityType: 'User',
      entityId: updated.id,
      oldValues: {
        firstName: existing.firstName,
        lastName: existing.lastName,
        email: existing.email,
        role: existing.role,
        status: existing.status,
      },
      newValues: updated,
      ipAddress,
    });

    return new UserResponseDto(updated);
  }

  private assertCanCreateRole(actorRole: UserRole, targetRole: UserRole) {
    if (targetRole === UserRole.OWNER) {
      throw new ForbiddenException('Owner accounts cannot be created through this endpoint.');
    }

    if (actorRole === UserRole.ADMIN && targetRole === UserRole.ADMIN) {
      throw new ForbiddenException('Admins cannot create peer admin accounts.');
    }
  }

  private assertCanManageTarget(
    actor: AuthenticatedUser,
    existingRole: UserRole,
    requestedRole?: UserRole,
  ) {
    if (existingRole === UserRole.OWNER && actor.role !== UserRole.OWNER) {
      throw new ForbiddenException('Only owners can manage owner accounts.');
    }

    if (requestedRole === UserRole.OWNER) {
      throw new ForbiddenException('Promoting users to owner is not allowed.');
    }

    if (actor.role === UserRole.ADMIN) {
      if (existingRole === UserRole.ADMIN) {
        throw new ForbiddenException('Admins cannot manage peer admin accounts.');
      }

      if (requestedRole === UserRole.ADMIN) {
        throw new ForbiddenException('Admins cannot promote users to admin.');
      }
    }
  }
}
