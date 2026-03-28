import { BillingCycle, Subscription, SubscriptionPlan, SubscriptionStatus } from '@prisma/client';

export class SubscriptionResponseDto {
  id: string;
  clinicId: string;
  planName: SubscriptionPlan;
  status: SubscriptionStatus;
  billingCycle: BillingCycle;
  price: string;
  startsAt: Date;
  endsAt: Date | null;
  createdAt: Date;
  updatedAt: Date;

  constructor(subscription: Subscription) {
    this.id = subscription.id;
    this.clinicId = subscription.clinicId;
    this.planName = subscription.planName;
    this.status = subscription.status;
    this.billingCycle = subscription.billingCycle;
    this.price = subscription.price.toString();
    this.startsAt = subscription.startsAt;
    this.endsAt = subscription.endsAt;
    this.createdAt = subscription.createdAt;
    this.updatedAt = subscription.updatedAt;
  }
}
