import { PrismaClient, BillingCycle, ClinicStatus, SubscriptionPlan, SubscriptionStatus, UserRole, UserStatus } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  const clinicName = process.env.SEED_CLINIC_NAME ?? 'Demo Clinic';
  const clinicSlug = process.env.SEED_CLINIC_SLUG ?? 'demo-clinic';
  const ownerEmail = process.env.SEED_OWNER_EMAIL ?? 'owner@demo-clinic.com';
  const ownerPassword = process.env.SEED_OWNER_PASSWORD ?? 'ChangeMe123!';
  const doctorEmail = process.env.SEED_DOCTOR_EMAIL ?? 'doctor@demo-clinic.com';
  const doctorPassword = process.env.SEED_DOCTOR_PASSWORD ?? ownerPassword;

  const passwordHash = await argon2.hash(ownerPassword);
  const doctorPasswordHash = await argon2.hash(doctorPassword);

  const bookingConfig = {
    shortDescription:
      'General consultations for adults and children, with same-week appointments and a calm, walk-in friendly environment.',
    address: '18 Harbour Street, Singapore 018989',
    phone: '+65 6123 4567',
    bookingEnabled: true,
    openWeekdays: [1, 2, 3, 4, 5, 6],
    openTime: '09:00',
    closeTime: '17:00',
    slotDurationMinutes: 30,
  };

  const clinic = await prisma.clinic.upsert({
    where: { slug: clinicSlug },
    update: {
      name: clinicName,
      email: ownerEmail,
      status: ClinicStatus.ACTIVE,
      ...bookingConfig,
    },
    create: {
      name: clinicName,
      slug: clinicSlug,
      email: ownerEmail,
      status: ClinicStatus.ACTIVE,
      ...bookingConfig,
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

  // Public booking resolves an ACTIVE DOCTOR to attach the appointment to, so the
  // clinic needs at least one or POST /public/clinics/:slug/appointments has nothing to book.
  const doctor = await prisma.user.upsert({
    where: { email: doctorEmail },
    update: {
      clinicId: clinic.id,
      firstName: 'Dana',
      lastName: 'Reyes',
      passwordHash: doctorPasswordHash,
      role: UserRole.DOCTOR,
      status: UserStatus.ACTIVE,
    },
    create: {
      clinicId: clinic.id,
      firstName: 'Dana',
      lastName: 'Reyes',
      email: doctorEmail,
      passwordHash: doctorPasswordHash,
      role: UserRole.DOCTOR,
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

  console.log(`Seeded clinic ${clinic.slug}`);
  console.log(`  owner:  ${owner.email}`);
  console.log(`  doctor: ${doctor.email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
