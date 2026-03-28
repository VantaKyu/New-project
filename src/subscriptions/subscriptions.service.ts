import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionResponseDto } from './dto/subscription-response.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';

@Injectable()
export class SubscriptionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async getMe(clinicId: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { clinicId },
    });

    if (!subscription) {
      throw new NotFoundException('Subscription not found.');
    }

    return new SubscriptionResponseDto(subscription);
  }

  async updateMe(clinicId: string, userId: string, dto: UpdateSubscriptionDto, ipAddress?: string) {
    const existing = await this.prisma.subscription.findUnique({
      where: { clinicId },
    });

    if (!existing) {
      throw new NotFoundException('Subscription not found.');
    }

    const updated = await this.prisma.subscription.update({
      where: { clinicId },
      data: {
        planName: dto.planName,
        status: dto.status,
        billingCycle: dto.billingCycle,
        price: dto.price,
        startsAt: dto.startsAt ? new Date(dto.startsAt) : undefined,
        endsAt: dto.endsAt ? new Date(dto.endsAt) : undefined,
      },
    });

    await this.auditLogsService.log({
      clinicId,
      userId,
      action: 'subscription.update',
      entityType: 'Subscription',
      entityId: updated.id,
      oldValues: existing,
      newValues: updated,
      ipAddress,
    });

    return new SubscriptionResponseDto(updated);
  }
}
