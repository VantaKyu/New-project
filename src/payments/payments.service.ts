import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PaginatedResponse } from '../common/dto/paginated-response.interface';
import { buildPaginationMeta, getPagination } from '../common/utils/pagination.util';
import { PrismaService } from '../prisma/prisma.service';
import { PaymentQueryDto } from './dto/payment-query.dto';
import { PaymentResponseDto } from './dto/payment-response.dto';

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(clinicId: string, query: PaymentQueryDto): Promise<PaginatedResponse<PaymentResponseDto>> {
    const { page, limit, skip } = getPagination(query);
    const where: Prisma.PaymentWhereInput = {
      clinicId,
      status: query.status,
      createdAt:
        query.dateFrom || query.dateTo
          ? {
              gte: query.dateFrom ? new Date(query.dateFrom) : undefined,
              lte: query.dateTo ? new Date(query.dateTo) : undefined,
            }
          : undefined,
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.payment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.payment.count({ where }),
    ]);

    return {
      data: items.map((payment) => new PaymentResponseDto(payment)),
      meta: buildPaginationMeta(page, limit, total),
    };
  }

  async findOne(clinicId: string, id: string) {
    const payment = await this.prisma.payment.findFirst({
      where: {
        id,
        clinicId,
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found.');
    }

    return new PaymentResponseDto(payment);
  }
}
