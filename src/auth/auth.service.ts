import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  BillingCycle,
  ClinicStatus,
  Prisma,
  SubscriptionPlan,
  SubscriptionStatus,
  UserRole,
  UserStatus,
} from '@prisma/client';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import type { StringValue } from 'ms';
import { PrismaService } from '../prisma/prisma.service';
import { slugify } from '../common/utils/slug.util';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { ClinicResponseDto } from '../clinics/dto/clinic-response.dto';
import { UserResponseDto } from '../users/dto/user-response.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterClinicDto } from './dto/register-clinic.dto';

const authUserSelect = {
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
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async registerClinic(dto: RegisterClinicDto, ipAddress?: string): Promise<AuthResponseDto> {
    const slug = slugify(dto.clinicSlug ?? dto.clinicName);

    if (!slug) {
      throw new BadRequestException('Clinic slug could not be generated.');
    }

    const existingClinic = await this.prisma.clinic.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (existingClinic) {
      throw new BadRequestException('Clinic slug is already in use.');
    }

    const normalizedEmail = dto.ownerEmail.toLowerCase();
    const existingUser = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });
    if (existingUser) {
      throw new BadRequestException('Owner email is already in use.');
    }

    const passwordHash = await argon2.hash(dto.ownerPassword);

    const result = await this.prisma.$transaction(async (tx) => {
      const clinic = await tx.clinic.create({
        data: {
          name: dto.clinicName,
          slug,
          address: dto.clinicAddress,
          phone: dto.clinicPhone,
          email: dto.clinicEmail?.toLowerCase() ?? normalizedEmail,
          status: ClinicStatus.ACTIVE,
        },
      });

      const owner = await tx.user.create({
        data: {
          clinicId: clinic.id,
          firstName: dto.ownerFirstName,
          lastName: dto.ownerLastName,
          email: normalizedEmail,
          passwordHash,
          role: UserRole.OWNER,
          status: UserStatus.ACTIVE,
        },
        select: authUserSelect,
      });

      await tx.subscription.create({
        data: {
          clinicId: clinic.id,
          planName: SubscriptionPlan.STARTER,
          status: SubscriptionStatus.ACTIVE,
          billingCycle: BillingCycle.MONTHLY,
          price: 0,
        },
      });

      await tx.auditLog.create({
        data: {
          clinicId: clinic.id,
          userId: owner.id,
          action: 'auth.register_clinic',
          entityType: 'Clinic',
          entityId: clinic.id,
          newValues: {
            clinicId: clinic.id,
            ownerEmail: owner.email,
            plan: SubscriptionPlan.STARTER,
          },
          ipAddress,
        },
      });

      return { clinic, owner };
    });

    const tokens = await this.issueTokens({
      sub: result.owner.id,
      clinicId: result.owner.clinicId,
      role: result.owner.role,
      email: result.owner.email,
    });

    await this.storeRefreshTokenHash(result.owner.id, tokens.refreshToken);

    return new AuthResponseDto({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: new UserResponseDto(result.owner),
      clinic: new ClinicResponseDto(result.clinic),
    });
  }

  async login(dto: LoginDto, ipAddress?: string): Promise<AuthResponseDto> {
    const email = dto.email.toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { clinic: true },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new ForbiddenException('User account is inactive.');
    }

    if (user.clinic.status !== ClinicStatus.ACTIVE) {
      throw new ForbiddenException('Clinic account is not active.');
    }

    const validPassword = await argon2.verify(user.passwordHash, dto.password);

    if (!validPassword) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    const payload: AuthenticatedUser = {
      sub: user.id,
      clinicId: user.clinicId,
      role: user.role,
      email: user.email,
    };

    const tokens = await this.issueTokens(payload);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        lastLoginAt: new Date(),
        refreshTokenHash: await argon2.hash(tokens.refreshToken),
      },
    });

    await this.prisma.auditLog.create({
      data: {
        clinicId: user.clinicId,
        userId: user.id,
        action: 'auth.login',
        entityType: 'User',
        entityId: user.id,
        newValues: { email: user.email },
        ipAddress,
      },
    });

    return new AuthResponseDto({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: new UserResponseDto(user),
      clinic: new ClinicResponseDto(user.clinic),
    });
  }

  async refresh(user: AuthenticatedUser): Promise<AuthResponseDto> {
    if (!user.refreshToken) {
      throw new UnauthorizedException('Refresh token is required.');
    }

    const existing = await this.prisma.user.findFirst({
      where: {
        id: user.sub,
        clinicId: user.clinicId,
      },
      include: {
        clinic: true,
      },
    });

    if (!existing?.refreshTokenHash) {
      throw new UnauthorizedException('Refresh session not found.');
    }

    const matches = await argon2.verify(existing.refreshTokenHash, user.refreshToken);
    if (!matches) {
      throw new UnauthorizedException('Refresh token is invalid.');
    }

    const payload: AuthenticatedUser = {
      sub: existing.id,
      clinicId: existing.clinicId,
      role: existing.role,
      email: existing.email,
    };

    const tokens = await this.issueTokens(payload);
    await this.storeRefreshTokenHash(existing.id, tokens.refreshToken);

    return new AuthResponseDto({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: new UserResponseDto(existing),
      clinic: new ClinicResponseDto(existing.clinic),
    });
  }

  async logout(user: AuthenticatedUser, ipAddress?: string) {
    await this.prisma.user.update({
      where: { id: user.sub },
      data: {
        refreshTokenHash: null,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        clinicId: user.clinicId,
        userId: user.sub,
        action: 'auth.logout',
        entityType: 'User',
        entityId: user.sub,
        ipAddress,
      },
    });

    return {
      message: 'Logged out successfully.',
    };
  }

  async getMe(user: AuthenticatedUser) {
    const existing = await this.prisma.user.findFirst({
      where: {
        id: user.sub,
        clinicId: user.clinicId,
      },
      select: authUserSelect,
    });

    if (!existing) {
      throw new UnauthorizedException('Authenticated user not found.');
    }

    return new UserResponseDto(existing);
  }

  private async issueTokens(payload: AuthenticatedUser) {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
        expiresIn: this.configService.getOrThrow<string>('JWT_ACCESS_EXPIRES_IN') as StringValue,
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.getOrThrow<string>('JWT_REFRESH_EXPIRES_IN') as StringValue,
      }),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }

  private async storeRefreshTokenHash(userId: string, refreshToken: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        refreshTokenHash: await argon2.hash(refreshToken),
      },
    });
  }
}
