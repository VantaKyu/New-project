import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AppointmentStatus, Clinic, PatientSex, UserRole, UserStatus } from '@prisma/client';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePublicBookingDto } from './dto/create-public-booking.dto';
import { PublicBookingResponseDto } from './dto/public-booking-response.dto';
import { PublicClinicResponseDto } from './dto/public-clinic-response.dto';
import {
  BusyInterval,
  DerivedDay,
  deriveAvailability,
  toLocalDateString,
} from './slot-derivation.util';

const DEFAULT_AVAILABILITY_DAYS = 6;

@Injectable()
export class PublicBookingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async listClinics(): Promise<PublicClinicResponseDto[]> {
    const clinics = await this.prisma.clinic.findMany({
      orderBy: { name: 'asc' },
    });

    return clinics.map((clinic) => new PublicClinicResponseDto(clinic));
  }

  async getClinic(slug: string): Promise<PublicClinicResponseDto> {
    return new PublicClinicResponseDto(await this.findClinicOrFail(slug));
  }

  async getAvailability(slug: string, days?: number): Promise<DerivedDay[]> {
    const clinic = await this.findClinicOrFail(slug);

    if (!this.isBookable(clinic)) {
      return [];
    }

    const windowDays = days ?? DEFAULT_AVAILABILITY_DAYS;
    const doctor = await this.findBookableDoctor(clinic.id);

    if (!doctor) {
      return [];
    }

    const now = new Date();
    const rangeEnd = new Date(now);
    rangeEnd.setDate(rangeEnd.getDate() + windowDays + 1);

    const busy = await this.findBusyIntervals(clinic.id, doctor.id, now, rangeEnd);

    return deriveAvailability({
      config: clinic,
      busy,
      days: windowDays,
      now,
    });
  }

  async createBooking(
    slug: string,
    dto: CreatePublicBookingDto,
    ipAddress?: string,
  ): Promise<PublicBookingResponseDto> {
    const clinic = await this.findClinicOrFail(slug);

    if (!this.isBookable(clinic)) {
      throw new BadRequestException('This clinic is not accepting online bookings.');
    }

    const slotStart = new Date(dto.slotStartsAt);

    if (Number.isNaN(slotStart.getTime())) {
      throw new BadRequestException('Invalid appointment slot.');
    }

    if (slotStart.getTime() <= Date.now()) {
      throw new BadRequestException('That appointment slot is in the past.');
    }

    const doctor = await this.findBookableDoctor(clinic.id);

    if (!doctor) {
      throw new BadRequestException('This clinic has no doctor available for online booking.');
    }

    // Appointment.createdBy is NOT NULL and references a User. A public booking has no
    // authenticated actor, so it is attributed to the clinic owner.
    const owner = await this.prisma.user.findFirst({
      where: { clinicId: clinic.id, role: UserRole.OWNER },
      orderBy: { createdAt: 'asc' },
    });

    if (!owner) {
      throw new BadRequestException('This clinic is not fully configured for online booking.');
    }

    const slotEnd = new Date(slotStart.getTime() + clinic.slotDurationMinutes * 60_000);

    // Confirm the requested slot is one this clinic actually offers, rather than
    // trusting an arbitrary instant supplied by the caller.
    const availability = await this.getAvailability(slug, DEFAULT_AVAILABILITY_DAYS);
    const offered = availability
      .flatMap((day) => day.slots)
      .find((slot) => slot.id === slotStart.toISOString());

    if (!offered) {
      throw new BadRequestException('That appointment slot is not offered by this clinic.');
    }

    if (!offered.available) {
      throw new ConflictException('That appointment slot has just been taken.');
    }

    const appointment = await this.prisma.$transaction(async (tx) => {
      // Re-check inside the transaction: availability was computed before this point.
      // Duration is a per-row value, so the overlap test has to happen after fetching
      // every candidate that starts before this slot ends.
      const candidates = await tx.appointment.findMany({
        where: {
          clinicId: clinic.id,
          doctorId: doctor.id,
          status: { notIn: [AppointmentStatus.CANCELLED, AppointmentStatus.NO_SHOW] },
          scheduledAt: {
            lt: slotEnd,
            gte: new Date(slotStart.getTime() - 12 * 60 * 60_000),
          },
        },
        select: { scheduledAt: true, durationMinutes: true },
      });

      const clashes = candidates.some((candidate) => {
        const candidateEnd = new Date(
          candidate.scheduledAt.getTime() + candidate.durationMinutes * 60_000,
        );
        return candidate.scheduledAt < slotEnd && slotStart < candidateEnd;
      });

      if (clashes) {
        throw new ConflictException('That appointment slot has just been taken.');
      }

      // Patient.email is not unique, so match on the clinic + email pair.
      const existingPatient = await tx.patient.findFirst({
        where: { clinicId: clinic.id, email: dto.email },
      });

      const patient =
        existingPatient ??
        (await tx.patient.create({
          data: {
            clinicId: clinic.id,
            firstName: dto.firstName.trim(),
            lastName: dto.lastName.trim(),
            email: dto.email.trim(),
            phone: dto.mobileNumber.trim(),
            dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : null,
            sex: dto.sex ?? PatientSex.UNKNOWN,
          },
        }));

      return tx.appointment.create({
        data: {
          clinicId: clinic.id,
          patientId: patient.id,
          doctorId: doctor.id,
          scheduledAt: slotStart,
          durationMinutes: clinic.slotDurationMinutes,
          status: AppointmentStatus.SCHEDULED,
          reasonForVisit: dto.reasonForVisit.trim(),
          notes: dto.notes?.trim() || null,
          createdBy: owner.id,
        },
        include: { patient: true },
      });
    });

    await this.auditLogsService.log({
      clinicId: clinic.id,
      userId: null,
      action: 'appointment.public.create',
      entityType: 'Appointment',
      entityId: appointment.id,
      newValues: {
        scheduledAt: appointment.scheduledAt.toISOString(),
        durationMinutes: appointment.durationMinutes,
        patientId: appointment.patientId,
        doctorId: appointment.doctorId,
      },
      ipAddress,
    });

    return new PublicBookingResponseDto({
      bookingReference: appointment.id.slice(0, 8).toUpperCase(),
      appointmentId: appointment.id,
      clinicSlug: clinic.slug,
      clinicName: clinic.name,
      selectedDate: toLocalDateString(appointment.scheduledAt),
      selectedTimeLabel: offered.label,
      patientFirstName: appointment.patient.firstName,
      patientLastName: appointment.patient.lastName,
      reasonForVisit: appointment.reasonForVisit ?? '',
    });
  }

  private async findClinicOrFail(slug: string): Promise<Clinic> {
    const clinic = await this.prisma.clinic.findUnique({ where: { slug } });

    if (!clinic) {
      throw new NotFoundException('Clinic not found.');
    }

    return clinic;
  }

  private isBookable(clinic: Clinic): boolean {
    return clinic.status === 'ACTIVE' && clinic.bookingEnabled;
  }

  private findBookableDoctor(clinicId: string) {
    return this.prisma.user.findFirst({
      where: { clinicId, role: UserRole.DOCTOR, status: UserStatus.ACTIVE },
      orderBy: { createdAt: 'asc' },
    });
  }

  private async findBusyIntervals(
    clinicId: string,
    doctorId: string,
    from: Date,
    to: Date,
  ): Promise<BusyInterval[]> {
    // Widen the lower bound so a long appointment starting before `from` still counts.
    const lookback = new Date(from.getTime() - 12 * 60 * 60_000);

    const appointments = await this.prisma.appointment.findMany({
      where: {
        clinicId,
        doctorId,
        status: { notIn: [AppointmentStatus.CANCELLED, AppointmentStatus.NO_SHOW] },
        scheduledAt: { gte: lookback, lte: to },
      },
      select: { scheduledAt: true, durationMinutes: true },
    });

    return appointments.map((appointment) => ({
      startsAt: appointment.scheduledAt,
      endsAt: new Date(appointment.scheduledAt.getTime() + appointment.durationMinutes * 60_000),
    }));
  }
}
