import { PrismaClient, BillingCycle, ClinicStatus, SubscriptionPlan, SubscriptionStatus, UserRole, UserStatus } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  const clinicName = process.env.SEED_CLINIC_NAME ?? 'Demo Clinic';
  const clinicSlug = process.env.SEED_CLINIC_SLUG ?? 'demo-clinic';
  const ownerEmail = process.env.SEED_OWNER_EMAIL ?? 'owner@demo-clinic.com';
  const ownerPassword = process.env.SEED_OWNER_PASSWORD ?? 'ChangeMe123!';

  const passwordHash = await argon2.hash(ownerPassword);

  const clinic = await prisma.clinic.upsert({
    where: { slug: clinicSlug },
    update: {
      name: clinicName,
      email: ownerEmail,
      status: ClinicStatus.ACTIVE,
    },
    create: {
      name: clinicName,
      slug: clinicSlug,
      email: ownerEmail,
      status: ClinicStatus.ACTIVE,
    },
  });

  const owner = await prisma.user.upsert({
    where: { email: ownerEmail },
    update: {
      clinicId: clinic.id,
      firstName: 'Demo',
      lastName: 'Owner',
      passwordHash,
      role: UserRole.OWNER,
      status: UserStatus.ACTIVE,
    },
    create: {
      clinicId: clinic.id,
      firstName: 'Demo',
      lastName: 'Owner',
      email: ownerEmail,
      passwordHash,
      role: UserRole.OWNER,
      status: UserStatus.ACTIVE,
    },
  });

  await prisma.subscription.upsert({
    where: { clinicId: clinic.id },
    update: {
      planName: SubscriptionPlan.STARTER,
      status: SubscriptionStatus.ACTIVE,
      billingCycle: BillingCycle.MONTHLY,
      price: 0,
    },
    create: {
      clinicId: clinic.id,
      planName: SubscriptionPlan.STARTER,
      status: SubscriptionStatus.ACTIVE,
      billingCycle: BillingCycle.MONTHLY,
      price: 0,
    },
  });

  await prisma.auditLog.create({
    data: {
      clinicId: clinic.id,
      userId: owner.id,
      action: 'seed.owner.upserted',
      entityType: 'User',
      entityId: owner.id,
      newValues: {
        email: owner.email,
        role: owner.role,
      },
    },
  });

  console.log(`Seeded clinic ${clinic.slug} with owner ${owner.email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
