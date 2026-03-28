import { Payment, PaymentStatus } from '@prisma/client';

export class PaymentResponseDto {
  id: string;
  clinicId: string;
  subscriptionId: string;
  amount: string;
  currency: string;
  status: PaymentStatus;
  paymentProvider: string | null;
  providerReference: string | null;
  paidAt: Date | null;
  createdAt: Date;

  constructor(payment: Payment) {
    this.id = payment.id;
    this.clinicId = payment.clinicId;
    this.subscriptionId = payment.subscriptionId;
    this.amount = payment.amount.toString();
    this.currency = payment.currency;
    this.status = payment.status;
    this.paymentProvider = payment.paymentProvider;
    this.providerReference = payment.providerReference;
    this.paidAt = payment.paidAt;
    this.createdAt = payment.createdAt;
  }
}
